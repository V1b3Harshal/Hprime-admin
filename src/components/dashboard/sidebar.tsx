"use client";

import { Link, NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Megaphone,
  Layers,
  Users,
  MessageCircle,
  Wallet,
  Folder,
  Plus,
  HelpCircle,
  Settings,
  ChevronDown,
  User,
  Search,
  Bot,
  LineChart,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";


const navItems = [
  { title: "Dashboard", icon: LayoutDashboard, href: "/" },
  { title: "Copilot", icon: Bot, href: "/copilot" },
  { title: "Users", icon: Users, href: "/users" },
  { title: "Intelligence", icon: MessageCircle, href: "/intelligence" },
  { title: "Moderation", icon: Layers, href: "/moderation" },
  { title: "Feedback", icon: Megaphone, href: "/feedback" },
  { title: "Providers", icon: Wallet, href: "/providers" },
  { title: "Notifications", icon: Folder, href: "/notifications" },
];

const bottomNavItems = [
  { title: "System", icon: Settings, href: "/system" },
];

export function DashboardSidebar(
  props: React.ComponentProps<typeof Sidebar>
) {
  const location = useLocation();
  return (
    <Sidebar collapsible="offcanvas" className="!border-r-0" {...props}>
      <SidebarHeader className="px-3 py-3">
        <div className="flex items-center justify-between w-full">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-2 outline-none w-full justify-start">
              <Avatar className="size-7.5 shrink-0">
                <AvatarFallback>HP</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">HPrime</span>
              <ChevronDown className="size-3 text-muted-foreground shrink-0" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel className="text-muted-foreground text-xs font-medium">
                Workspaces
              </DropdownMenuLabel>
              <DropdownMenuItem>
                <Avatar className="size-5 mr-2 shrink-0">
                  <AvatarImage src="https://api.dicebear.com/9.x/glass/svg?seed=creator" />
                  <AvatarFallback>CR</AvatarFallback>
                </Avatar>
                Creator Hub
              </DropdownMenuItem>
              <DropdownMenuItem>
                <div className="size-5 rounded bg-blue-500/20 mr-2 flex items-center justify-center text-xs font-bold text-blue-600 dark:text-blue-400">
                  M
                </div>
                Marketing Team
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <Plus className="size-4 mr-2" />
                Create Workspace
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="size-4 mr-2" />
                Profile
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="ghost" size="icon" className="size-7 shrink-0">
            <Search className="size-3.5" />
          </Button>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location.pathname === item.href || (item.href !== '/' && location.pathname.startsWith(item.href))}
                    className="h-9"
                  >
                    <Link to={item.href}>
                      <item.icon
                        className="size-4 shrink-0"
                      />
                      <span className="text-sm">{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-2 pb-3">
        <SidebarMenu>
          {bottomNavItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild className="h-9">
                <Link to={item.href}>
                  <item.icon className="size-4 shrink-0 text-muted-foreground" />
                  <span className="text-sm">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>

        <div className="group/sidebar relative flex flex-col gap-2 rounded-lg border p-4 text-sm w-full bg-background group-data-[collapsible=icon]:hidden">
          <div className="text-balance text-lg font-semibold leading-tight group-hover/sidebar:underline">
            HPrime Admin Panel
          </div>
          <div className="text-muted-foreground">
            Manage users, monitor streaming metrics, and review AI insights.
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
