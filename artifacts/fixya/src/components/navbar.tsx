import { useState, useEffect } from 'react';
import { Link, useLocation } from 'wouter';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Moon, Sun, Menu, MessageSquare, Heart, LayoutDashboard, User as UserIcon, LogOut, Star, HelpCircle } from 'lucide-react';
import { useTheme } from 'next-themes';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';

export function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { theme, setTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => { logout(); setLocation('/'); };

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'admin') return '/admin';
    if (user.role === 'worker') return '/worker-dashboard';
    return '/dashboard';
  };

  const initials = user ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase() : '';

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <>
      <Link href="/search" onClick={onClick} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        Servicios
      </Link>
      <Link href="/#how-it-works" onClick={onClick} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        ¿Cómo funciona?
      </Link>
      {!isAuthenticated && (
        <Link href="/register-worker" onClick={onClick} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
          Para profesionales
        </Link>
      )}
      <Link href="/premium" onClick={onClick} className="text-sm font-medium text-yellow-600 dark:text-yellow-400 hover:text-yellow-500 transition-colors flex items-center gap-1">
        <Star className="h-3.5 w-3.5" /> Premium
      </Link>
      <Link href="/support" onClick={onClick} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
        Ayuda
      </Link>
    </>
  );

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 border-b ${isScrolled ? 'bg-background/90 backdrop-blur-md border-border shadow-sm' : 'bg-background border-transparent'}`}>
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-black text-primary tracking-tight">FIXYA</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <NavLinks />
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="hidden sm:flex"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          {isAuthenticated && user ? (
            <div className="hidden sm:flex items-center gap-1">
              <Button variant="ghost" size="icon" asChild>
                <Link href="/favorites"><Heart className="h-5 w-5" /></Link>
              </Button>
              <Button variant="ghost" size="icon" asChild>
                <Link href="/messages"><MessageSquare className="h-5 w-5" /></Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10 border-2 border-primary/10">
                      <AvatarImage src={user.avatarUrl || undefined} alt={user.firstName} />
                      <AvatarFallback className="bg-primary/10 text-primary font-bold">{initials}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <div className="flex items-center justify-start gap-2 p-2">
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">{user.firstName} {user.lastName}</p>
                      <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                      {user.role === 'worker' && <Badge variant="secondary" className="w-fit text-xs">Profesional</Badge>}
                      {user.role === 'admin' && <Badge className="w-fit text-xs bg-primary">Admin</Badge>}
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={getDashboardLink()} className="cursor-pointer w-full flex items-center">
                      <LayoutDashboard className="mr-2 h-4 w-4" /> Panel de control
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/support" className="cursor-pointer w-full flex items-center">
                      <HelpCircle className="mr-2 h-4 w-4" /> Centro de ayuda
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" /> Cerrar sesión
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">Iniciar sesión</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register">Registrarse</Link>
              </Button>
            </div>
          )}

          {/* Mobile menu */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px]">
              <div className="flex flex-col gap-6 mt-8">
                <div className="flex items-center gap-2">
                  <span className="text-2xl font-black text-primary">FIXYA</span>
                </div>
                <nav className="flex flex-col gap-4">
                  <NavLinks />
                </nav>
                <div className="h-px bg-border" />
                {isAuthenticated && user ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user.avatarUrl || undefined} />
                        <AvatarFallback>{initials}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{user.firstName} {user.lastName}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <Button className="w-full" asChild>
                      <Link href={getDashboardLink()}><LayoutDashboard className="mr-2 h-4 w-4" /> Panel de control</Link>
                    </Button>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href="/favorites"><Heart className="mr-1 h-4 w-4" /> Favoritos</Link>
                      </Button>
                      <Button variant="outline" size="sm" asChild>
                        <Link href="/messages"><MessageSquare className="mr-1 h-4 w-4" /> Mensajes</Link>
                      </Button>
                    </div>
                    <Button variant="destructive" size="sm" onClick={handleLogout}>
                      <LogOut className="mr-2 h-4 w-4" /> Cerrar sesión
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <Button variant="outline" asChild><Link href="/login">Iniciar sesión</Link></Button>
                    <Button asChild><Link href="/register">Registrarse</Link></Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
