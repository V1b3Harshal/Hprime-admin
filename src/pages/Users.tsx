import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { Search, Ban, Unlock, LogOut, User, BarChart2, Eye, Tag, ChevronsUpDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { GlobalLabelsModal } from '../components/GlobalLabelsModal';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { 
  flexRender, 
  getCoreRowModel, 
  getPaginationRowModel, 
  getSortedRowModel, 
  useReactTable 
} from '@tanstack/react-table';
import type { ColumnDef, SortingState } from '@tanstack/react-table';

export const Users = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showLabelsModal, setShowLabelsModal] = useState(false);
  const [globalLabels, setGlobalLabels] = useState<any[]>([]);
  const [sorting, setSorting] = useState<SortingState>([]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const [usersRes, labelsRes] = await Promise.all([
        api.fetch(`/v1/admin/users?limit=100${search ? `&search=${search}` : ''}`),
        api.fetch(`/v1/admin/labels`)
      ]);
      setUsers(usersRes.data?.users || []);
      setGlobalLabels(labelsRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers();
  };

  const toggleBan = async (id: string, isBanned: boolean) => {
    if (!confirm(`Are you sure you want to ${isBanned ? 'unban' : 'ban'} this user?`)) return;
    try {
      await api.fetch(`/v1/admin/users/${id}/ban`, {
        method: 'POST',
        body: JSON.stringify({ banned: !isBanned, reason: 'Admin action' })
      });
      fetchUsers();
    } catch (err) {
      alert('Failed to ban/unban user');
    }
  };

  const forceLogout = async (id: string) => {
    if (!confirm('Force logout this user from all devices?')) return;
    try {
      await api.fetch(`/v1/admin/users/${id}/revoke-sessions`, { method: 'POST' });
      alert('Sessions revoked');
    } catch (err) {
      alert('Failed to revoke sessions');
    }
  };

  const getAvatarBorderColor = (user: any) => {
    const userLabels = user.preferences?.labels || [];
    if (userLabels.length > 0) {
      const firstLabel = globalLabels.find(gl => gl.name === userLabels[0]);
      if (firstLabel && firstLabel.color) return firstLabel.color;
    }
    return 'transparent';
  };

  const columns = useMemo<ColumnDef<any>[]>(() => [
    {
      accessorKey: "display_name",
      header: ({ column }) => (
        <Button variant="ghost" className="h-auto p-0 font-medium text-xs hover:bg-transparent" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          User <ChevronsUpDown className="ml-1 size-3" />
        </Button>
      ),
      cell: ({ row }) => {
        const user = row.original;
        const borderColor = getAvatarBorderColor(user);
        return (
          <div className="flex items-center gap-3">
            <Avatar className="size-10 border-2" style={{ borderColor }}>
              <AvatarImage src={user.avatar} alt="Avatar" />
              <AvatarFallback><User size={20} className="text-muted-foreground" /></AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-semibold">{user.display_name || 'No Name'}</span>
              <span className="text-sm text-muted-foreground">{user.email}</span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "banned",
      header: ({ column }) => (
        <Button variant="ghost" className="h-auto p-0 font-medium text-xs hover:bg-transparent" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Status <ChevronsUpDown className="ml-1 size-3" />
        </Button>
      ),
      cell: ({ row }) => {
        const user = row.original;
        return user.banned ? (
          <Badge variant="destructive">Banned</Badge>
        ) : user.is_streaming ? (
          <Badge variant="default" className="bg-emerald-500 hover:bg-emerald-600">Online</Badge>
        ) : (
          <Badge variant="secondary">Offline</Badge>
        );
      },
    },
    {
      accessorKey: "session_count",
      header: ({ column }) => (
        <Button variant="ghost" className="h-auto p-0 font-medium text-xs hover:bg-transparent" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Sessions <ChevronsUpDown className="ml-1 size-3" />
        </Button>
      ),
      cell: ({ row }) => <span>{row.original.session_count} devices</span>,
    },
    {
      accessorKey: "created_at",
      header: ({ column }) => (
        <Button variant="ghost" className="h-auto p-0 font-medium text-xs hover:bg-transparent" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}>
          Joined <ChevronsUpDown className="ml-1 size-3" />
        </Button>
      ),
      cell: ({ row }) => <span>{new Date(row.original.created_at).toLocaleDateString()}</span>,
    },
    {
      id: "actions",
      header: () => <div className="text-right">Actions</div>,
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="icon" onClick={() => navigate('/users/' + user.user_id)} title="View User Details">
              <Eye size={16} />
            </Button>
            <Button variant="outline" size="icon" asChild title="View PostHog Analytics">
              <a href={`https://us.posthog.com/person/${user.user_id}`} target="_blank" rel="noopener noreferrer">
                <BarChart2 size={16} />
              </a>
            </Button>
            <Button variant={user.banned ? "outline" : "destructive"} size="icon" onClick={() => toggleBan(user.user_id, user.banned)} title={user.banned ? "Unban User" : "Ban User"}>
              {user.banned ? <Unlock size={16} /> : <Ban size={16} />}
            </Button>
            <Button variant="outline" size="icon" onClick={() => forceLogout(user.user_id)} title="Force Logout">
              <LogOut size={16} />
            </Button>
          </div>
        );
      },
    },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [globalLabels, navigate]);

  const table = useReactTable({
    data: users,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 8 } },
  });

  const pageSize = table.getState().pagination.pageSize;
  const pageIndex = table.getState().pagination.pageIndex;
  const totalRows = users.length;
  const from = totalRows === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min((pageIndex + 1) * pageSize, totalRows);

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground mt-1">Manage users, sessions, and ban status.</p>
        </div>
        <Button variant="outline" onClick={() => setShowLabelsModal(true)} className="gap-2">
          <Tag size={16} /> Manage Global Labels
        </Button>
      </div>

      <div className="rounded-lg border bg-card text-card-foreground flex flex-col shadow-sm">
        <div className="p-4 border-b">
          <form onSubmit={handleSearch} className="flex items-center gap-4">
            <div className="relative flex-1 w-full sm:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              <Input 
                type="text" 
                placeholder="Search by email, name or fingerprint..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <Button type="submit" size="sm" className="h-9">Search</Button>
          </form>
        </div>

        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading users...</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id} className="hover:bg-transparent">
                      {headerGroup.headers.map((header) => (
                        <TableHead key={header.id} className="text-xs font-medium text-muted-foreground h-10 whitespace-nowrap">
                          {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                        </TableHead>
                      ))}
                    </TableRow>
                  ))}
                </TableHeader>
                <TableBody>
                  {table.getRowModel().rows.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow key={row.id} className="border-b last:border-0 hover:bg-muted/30">
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id} className="py-3 whitespace-nowrap">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                        No users found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-3 border-t">
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span>
                  {totalRows === 0
                    ? "0 users"
                    : `Showing ${from} to ${to} of ${totalRows} users`}
                </span>
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline">Rows per page</span>
                  <Select value={String(pageSize)} onValueChange={(v) => table.setPageSize(Number(v))}>
                    <SelectTrigger className="h-8 w-[70px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="8">8</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="icon" className="size-8" onClick={() => table.setPageIndex(0)} disabled={!table.getCanPreviousPage()}>
                  <ChevronsLeft className="size-4" />
                </Button>
                <Button variant="outline" size="icon" className="size-8" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
                  <ChevronLeft className="size-4" />
                </Button>
                <span className="px-2 text-sm tabular-nums">
                  {pageIndex + 1} / {table.getPageCount() || 1}
                </span>
                <Button variant="outline" size="icon" className="size-8" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
                  <ChevronRight className="size-4" />
                </Button>
                <Button variant="outline" size="icon" className="size-8" onClick={() => table.setPageIndex(table.getPageCount() - 1)} disabled={!table.getCanNextPage()}>
                  <ChevronsRight className="size-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {showLabelsModal && <GlobalLabelsModal onClose={() => setShowLabelsModal(false)} />}
    </div>
  );
};
