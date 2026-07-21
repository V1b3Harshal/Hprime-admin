import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { Shield, Search, XCircle, Film, Tv, Ban } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '../components/ui/table';

interface BlacklistItem {
  tmdb_id: number;
  media_type: string;
  reason: string;
  created_at: string;
  title?: string;
  release_date?: string;
}

interface SearchResult {
  id: number;
  title?: string;
  name?: string;
  mediaType?: string;
  media_type?: string;
  type?: string;
  releaseDate?: string;
  release_date?: string;
  first_air_date?: string;
  posterPath?: string;
  poster_path?: string;
}

export const Moderation = () => {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [blacklist, setBlacklist] = useState<BlacklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search State
  const [query, setQuery] = useState(initialQuery);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchBlacklist = async () => {
    setLoading(true);
    try {
      const { data } = await api.fetch('/v1/admin/moderation/blacklist');
      setBlacklist(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlacklist();
    if (initialQuery) {
      handleSearch(initialQuery);
    }
  }, [initialQuery]);

  const handleSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const { results } = await api.fetch(`/v1/admin/moderation/search?q=${encodeURIComponent(searchTerm)}`);
      setSearchResults(results?.matches || []);
    } catch (err) {
      console.error('Search failed', err);
    } finally {
      setIsSearching(false);
    }
  };

  const onSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    
    searchTimeoutRef.current = setTimeout(() => {
      handleSearch(val);
    }, 500);
  };

  const handleBan = async (item: SearchResult) => {
    if (!confirm(`Ban "${item.title || item.name}"?`)) return;
    try {
      await api.fetch('/v1/admin/moderation/blacklist', {
        method: 'POST',
        body: JSON.stringify({ 
          tmdb_id: item.id, 
          media_type: item.mediaType || item.media_type || item.type || (item.name ? 'tv' : 'movie'), 
          reason: 'Manual Admin Ban',
          title: item.title || item.name,
          release_date: item.releaseDate || item.release_date || item.first_air_date
        })
      });
      fetchBlacklist();
      setQuery('');
      setSearchResults([]);
    } catch {
      alert('Failed to add to blacklist');
    }
  };

  const handleRemove = async (tmdbId: number) => {
    if (!confirm(`Unban TMDB ID ${tmdbId}?`)) return;
    try {
      await api.fetch(`/v1/admin/moderation/blacklist/${tmdbId}`, { method: 'DELETE' });
      fetchBlacklist();
    } catch {
      alert('Failed to remove from blacklist');
    }
  };

  if (loading) return <div className="p-6 text-muted-foreground">Loading moderation data...</div>;

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Shield className="h-6 w-6" /> Content Moderation
        </h1>
        <p className="text-muted-foreground">
          Find and ban specific movies or TV shows from appearing in the app.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Find & Ban Content</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                type="text" 
                value={query} 
                onChange={onSearchChange} 
                className="pl-9"
                placeholder="Search a movie or TV show name..." 
              />
            </div>

            {isSearching && <div className="text-sm text-muted-foreground">Searching...</div>}

            {!isSearching && searchResults.length > 0 && (
              <div className="flex flex-col gap-3 mt-4">
                {searchResults.map(item => {
                  const title = item.title || item.name || 'Unknown';
                  const date = item.releaseDate || item.release_date || item.first_air_date || 'N/A';
                  const type = item.mediaType || item.media_type || item.type || (item.name ? 'tv' : 'movie');
                  const isTv = type === 'tv';
                  const poster = item.posterPath || item.poster_path;

                  return (
                    <div key={item.id} className="flex items-center gap-4 bg-muted/30 p-3 rounded-lg border">
                      {poster ? (
                        <img src={`https://image.tmdb.org/t/p/w92${poster}`} alt={title} className="w-12 h-16 rounded object-cover" />
                      ) : (
                        <div className="w-12 h-16 rounded bg-muted flex items-center justify-center">
                          <Film className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                      
                      <div className="flex-1 flex flex-col min-w-0">
                        <span className="font-medium flex items-center gap-2 truncate">
                          {isTv ? <Tv className="h-4 w-4 text-muted-foreground shrink-0" /> : <Film className="h-4 w-4 text-muted-foreground shrink-0" />}
                          <span className="truncate">{title}</span>
                        </span>
                        <span className="text-sm text-muted-foreground mt-1">
                          {date.split('-')[0]} • TMDB: {item.id}
                        </span>
                      </div>

                      <Button onClick={() => handleBan(item)} variant="destructive" size="sm" className="gap-2 shrink-0">
                        <Ban className="h-4 w-4" /> Ban
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Blacklisted Content</CardTitle>
          </CardHeader>
          <CardContent>
            {blacklist.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">No content is currently banned.</p>
            ) : (
              <div className="border rounded-md">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Content</TableHead>
                      <TableHead>Year</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>ID</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {blacklist.map(item => (
                      <TableRow key={item.tmdb_id}>
                        <TableCell className="font-medium">{item.title || 'Unknown Title'}</TableCell>
                        <TableCell className="text-muted-foreground">{item.release_date?.split('-')[0] || 'N/A'}</TableCell>
                        <TableCell className="capitalize text-muted-foreground">{item.media_type}</TableCell>
                        <TableCell className="text-muted-foreground">{item.tmdb_id}</TableCell>
                        <TableCell>
                          <Button onClick={() => handleRemove(item.tmdb_id)} variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
