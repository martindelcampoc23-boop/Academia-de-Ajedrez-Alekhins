'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useCart } from '@/components/providers/CartProvider';
import { useLocaleCurrency } from '@/components/providers/LocaleCurrencyProvider';
import { GlobalSearch } from '@/components/ui/GlobalSearch';
import { playLogoClickSound } from '@/lib/soundEffects';
import {
  ShoppingBag,
  Search,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  ShieldCheck,
  Target,
  Video,
  Award,
  Users,
  Building2,
  Zap,
  GraduationCap,
} from 'lucide-react';

export function Header() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { cart, setIsOpen: setCartOpen } = useCart();
  const { currency, setCurrency } = useLocaleCurrency();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [academyDropdownOpen, setAcademyDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const cartCount = cart.items.reduce((acc, item) => acc + item.quantity, 0);
  const user = session?.user;
  const role = (user as any)?.role || 'CUSTOMER';

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isStore =
    pathname.startsWith('/tienda') ||
    pathname.startsWith('/producto') ||
    pathname.startsWith('/carrito') ||
    pathname.startsWith('/checkout');

  const isAcademyActive =
    pathname.startsWith('/la-academia') ||
    pathname.startsWith('/roberto-martin-del-campo') ||
    pathname.startsWith('/entrenadores') ||
    pathname.startsWith('/videos');

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#172B46] border-b border-[#233F65] text-[#FAF8F2] shadow-xl">
        {/* Top Utility Bar: Dominio, Director, Envío Gratis, Moneda */}
        <div className="bg-[#0F1D30] border-b border-[#1C3454] text-[11px] text-[#C4CBD4] py-1.5 px-4 hidden md:block">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 lg:gap-4 truncate">
              <span className="font-semibold tracking-wider text-[#C5A46D] uppercase shrink-0">
                ACADEMIA ALEKHINS
              </span>
              <span className="text-[#4B5563]">|</span>
              <span className="truncate">Director Académico: MI Roberto Martín del Campo Cárdenas</span>
              {isStore && (
                <>
                  <span className="text-[#4B5563] hidden lg:inline">|</span>
                  <span className="text-emerald-400 font-semibold hidden lg:inline shrink-0">
                    Envío Gratis en Tienda desde $1,500 MXN
                  </span>
                </>
              )}
            </div>

            {isStore && (
              <div className="flex items-center gap-4 font-medium shrink-0">
                {/* Selector de Moneda Funcional (MXN / USD) */}
                <div className="flex items-center gap-1.5 bg-[#172B46] px-2 py-0.5 rounded border border-[#233F65]">
                  <span className="text-[10px] text-[#9CA3AF]">Moneda:</span>
                  <button
                    type="button"
                    onClick={() => setCurrency('MXN')}
                    className={`px-1.5 py-0.5 rounded transition cursor-pointer ${
                      currency === 'MXN' ? 'bg-[#C5A46D] text-[#0F1D30] font-bold' : 'hover:text-white'
                    }`}
                  >
                    MXN ($)
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency('USD')}
                    className={`px-1.5 py-0.5 rounded transition cursor-pointer ${
                      currency === 'USD' ? 'bg-[#C5A46D] text-[#0F1D30] font-bold' : 'hover:text-white'
                    }`}
                  >
                    USD ($)
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between gap-3">
          {/* Logo Original de Academia Alekhins */}
          <Link href="/" onClick={playLogoClickSound} className="flex items-center group shrink-0">
            <img
              src="/alekhins-logo-vector.svg"
              alt="Academia Alekhins"
              className="h-10 sm:h-12 md:h-13 w-auto brightness-110 group-hover:brightness-125 transition-all duration-300"
            />
          </Link>

          {/* Menú Principal Desktop (visible desde lg >= 1024px) */}
          <nav className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-[11px] font-semibold uppercase tracking-wider">
            <Link
              href="/"
              className={`py-2 transition hover:text-[#C5A46D] whitespace-nowrap ${
                pathname === '/' ? 'text-[#C5A46D] font-bold border-b-2 border-[#C5A46D]' : 'text-[#FAF8F2]'
              }`}
            >
              Inicio
            </Link>

            {/* Dropdown La Academia */}
            <div
              className="relative"
              onMouseEnter={() => setAcademyDropdownOpen(true)}
              onMouseLeave={() => setAcademyDropdownOpen(false)}
            >
              <Link
                href="/la-academia"
                className={`py-2 transition hover:text-[#C5A46D] inline-flex items-center gap-1 whitespace-nowrap ${
                  isAcademyActive ? 'text-[#C5A46D] font-bold border-b-2 border-[#C5A46D]' : 'text-[#E5DFD1]'
                }`}
              >
                <span>La Academia</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-75" />
              </Link>

              {academyDropdownOpen && (
                <div className="absolute left-0 top-full pt-1 w-60 z-50">
                  <div className="bg-[#0F1D30] border border-[#233F65] rounded-xl shadow-2xl py-2 text-xs normal-case tracking-normal">
                    <Link
                      href="/la-academia"
                      onClick={() => setAcademyDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[#FAF8F2] hover:bg-[#172B46] hover:text-[#C5A46D] transition"
                    >
                      <Building2 className="w-4 h-4 text-[#C5A46D]" />
                      <span>Historia &amp; Metodología</span>
                    </Link>
                    <Link
                      href="/la-academia/director"
                      onClick={() => setAcademyDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[#FAF8F2] hover:bg-[#172B46] hover:text-[#C5A46D] transition"
                    >
                      <Award className="w-4 h-4 text-[#C5A46D]" />
                      <span>MI Roberto Martín del Campo</span>
                    </Link>
                    <Link
                      href="/entrenadores"
                      onClick={() => setAcademyDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[#FAF8F2] hover:bg-[#172B46] hover:text-[#C5A46D] transition"
                    >
                      <Users className="w-4 h-4 text-[#C5A46D]" />
                      <span>Cuerpo Técnico</span>
                    </Link>
                    <Link
                      href="/videos"
                      onClick={() => setAcademyDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[#FAF8F2] hover:bg-[#172B46] hover:text-[#C5A46D] transition border-t border-[#1C3454] mt-1"
                    >
                      <Video className="w-4 h-4 text-[#C5A46D]" />
                      <span>Masterclass &amp; Videos</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/programas"
              className={`py-2 transition hover:text-[#C5A46D] whitespace-nowrap ${
                pathname.startsWith('/programas') || pathname.startsWith('/entrenamiento')
                  ? 'text-[#C5A46D] font-bold border-b-2 border-[#C5A46D]'
                  : 'text-[#E5DFD1]'
              }`}
            >
              Programas
            </Link>

            <Link
              href="/clases-personalizadas"
              className={`py-2 transition hover:text-[#C5A46D] whitespace-nowrap ${
                pathname.startsWith('/clases-personalizadas')
                  ? 'text-[#C5A46D] font-bold border-b-2 border-[#C5A46D]'
                  : 'text-[#E5DFD1]'
              }`}
            >
              Clases 1 a 1
            </Link>

            <Link
              href="/evaluacion"
              className={`py-2 transition hover:text-[#C5A46D] inline-flex items-center gap-1 whitespace-nowrap ${
                pathname.startsWith('/evaluacion')
                  ? 'text-[#C5A46D] font-bold border-b-2 border-[#C5A46D]'
                  : 'text-[#C5A46D]/90'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              <span>Test de Nivel</span>
            </Link>

            <Link
              href="/entrenamiento-tactico"
              className={`py-2 transition hover:text-[#C5A46D] inline-flex items-center gap-1 whitespace-nowrap ${
                pathname.startsWith('/entrenamiento-tactico')
                  ? 'text-[#C5A46D] font-bold border-b-2 border-[#C5A46D]'
                  : 'text-[#E5DFD1]'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-[#C5A46D]" />
              <span>Entrenamiento</span>
            </Link>

            <Link
              href="/tienda"
              className={`py-2 transition hover:text-[#C5A46D] whitespace-nowrap ${
                pathname.startsWith('/tienda') || pathname.startsWith('/producto')
                  ? 'text-[#C5A46D] font-bold border-b-2 border-[#C5A46D]'
                  : 'text-[#E5DFD1]'
              }`}
            >
              Tienda
            </Link>

            <Link
              href="/clubes-y-escuelas"
              className={`py-2 transition hover:text-[#C5A46D] whitespace-nowrap hidden xl:inline-block ${
                pathname === '/clubes-y-escuelas'
                  ? 'text-[#C5A46D] font-bold border-b-2 border-[#C5A46D]'
                  : 'text-[#E5DFD1]'
              }`}
            >
              Escuelas
            </Link>

            <Link
              href="/articulos"
              className={`py-2 transition hover:text-[#C5A46D] whitespace-nowrap ${
                pathname.startsWith('/articulos')
                  ? 'text-[#C5A46D] font-bold border-b-2 border-[#C5A46D]'
                  : 'text-[#E5DFD1]'
              }`}
            >
              Blog
            </Link>

            <Link
              href="/contacto"
              className={`py-2 transition hover:text-[#C5A46D] whitespace-nowrap ${
                pathname === '/contacto'
                  ? 'text-[#C5A46D] font-bold border-b-2 border-[#C5A46D]'
                  : 'text-[#E5DFD1]'
              }`}
            >
              Contacto
            </Link>
          </nav>

          {/* Right Action Icons: Search, Cart, User */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Búsqueda */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Buscar en la plataforma"
              className="p-2 text-[#C4CBD4] hover:text-[#C5A46D] transition cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Carrito de Compras */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label="Carrito de compras"
              className="relative p-2 text-[#C4CBD4] hover:text-[#C5A46D] transition cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#C5A46D] text-[#0F1D30] text-[10px] font-black rounded-full h-4 w-4 flex items-center justify-center shadow">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Menú Usuario / Cuenta */}
            <div className="relative" ref={dropdownRef}>
              {session?.user ? (
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-1.5 p-1.5 rounded-full hover:bg-[#1C3454] transition text-xs font-semibold cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-[#0F1D30] border border-[#C5A46D] flex items-center justify-center text-[#C5A46D] font-bold">
                    {user?.name ? user.name[0].toUpperCase() : 'U'}
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#9CA3AF]" />
                </button>
              ) : (
                <Link
                  href="/login"
                  className="p-2 text-[#C4CBD4] hover:text-[#C5A46D] transition inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider"
                >
                  <User className="w-5 h-5" />
                  <span className="hidden sm:inline">Ingresar</span>
                </Link>
              )}

              {/* User Dropdown */}
              {userDropdownOpen && session?.user && (
                <div className="absolute right-0 mt-2 w-52 bg-[#0F1D30] border border-[#233F65] rounded-xl shadow-2xl py-2 z-50 text-xs text-[#FAF8F2]">
                  <div className="px-4 py-2 border-b border-[#1C3454]">
                    <p className="font-bold text-white truncate">{user?.name}</p>
                    <p className="text-[11px] text-[#9CA3AF] truncate">{user?.email}</p>
                  </div>

                  <Link
                    href="/mi-cuenta"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 hover:bg-[#172B46] hover:text-[#C5A46D] transition"
                  >
                    <User className="w-4 h-4 text-[#C5A46D]" />
                    <span>Mi Cuenta &amp; Suscripciones</span>
                  </Link>

                  <Link
                    href="/entrenamiento-tactico"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 hover:bg-[#172B46] hover:text-[#C5A46D] transition"
                  >
                    <Zap className="w-4 h-4 text-[#C5A46D]" />
                    <span>Modo Entrenamiento</span>
                  </Link>

                  <Link
                    href="/aula-virtual"
                    onClick={() => setUserDropdownOpen(false)}
                    className="flex items-center gap-2 px-4 py-2.5 hover:bg-[#172B46] hover:text-[#C5A46D] transition"
                  >
                    <Video className="w-4 h-4 text-emerald-400" />
                    <span>Aula Virtual</span>
                  </Link>

                  {(role === 'SUPERADMIN' || role === 'ADMIN' || role === 'COACH') && (
                    <Link
                      href="/maestro"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 hover:bg-[#172B46] text-purple-300 font-semibold transition"
                    >
                      <GraduationCap className="w-4 h-4" />
                      <span>Panel del Maestro</span>
                    </Link>
                  )}

                  {(role === 'SUPERADMIN' || role === 'ADMIN' || role === 'OPERACIONES') && (
                    <Link
                      href="/admin"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 hover:bg-[#172B46] text-[#C5A46D] font-semibold transition"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Panel Administrativo</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setUserDropdownOpen(false);
                      signOut({ callbackUrl: '/' });
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-red-400 hover:bg-[#172B46] transition border-t border-[#1C3454] mt-1 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Cerrar Sesión</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-[#C4CBD4] hover:text-[#C5A46D] transition cursor-pointer"
              aria-label="Abrir menú"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0F1D30] border-t border-[#1C3454] px-4 py-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1C3454] text-xs">
              <span className="text-[#C5A46D] font-bold">AJEDREZPROFESIONAL.COM</span>
              {isStore && (
                <button
                  type="button"
                  onClick={() => setCurrency(currency === 'MXN' ? 'USD' : 'MXN')}
                  className="px-2.5 py-1 rounded bg-[#172B46] text-[#C5A46D] border border-[#233F65] font-bold cursor-pointer"
                >
                  Moneda: {currency}
                </button>
              )}
            </div>

            <nav className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs font-semibold uppercase tracking-wider">
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#FAF8F2] hover:text-[#C5A46D]">
                Inicio
              </Link>
              <Link href="/la-academia" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#FAF8F2] hover:text-[#C5A46D]">
                La Academia
              </Link>
              <Link href="/la-academia/director" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#C5A46D] hover:text-white">
                Director Técnico (MI)
              </Link>
              <Link href="/programas" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#FAF8F2] hover:text-[#C5A46D]">
                Programas Académicos
              </Link>
              <Link href="/clases-personalizadas" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#FAF8F2] hover:text-[#C5A46D]">
                Clases Personalizadas 1 a 1
              </Link>
              <Link href="/evaluacion" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#C5A46D] hover:text-white">
                Test Diagnóstico de Nivel
              </Link>
              <Link href="/entrenamiento-tactico" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#C5A46D] hover:text-white inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5" /> Modo Entrenamiento
              </Link>
              <Link href="/aula-virtual" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-emerald-300 hover:text-white inline-flex items-center gap-1.5">
                <Video className="w-3.5 h-3.5" /> Aula Virtual
              </Link>
              <Link href="/entrenadores" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#FAF8F2] hover:text-[#C5A46D]">
                Entrenadores
              </Link>
              <Link href="/videos" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#FAF8F2] hover:text-[#C5A46D]">
                Masterclass &amp; Videos
              </Link>
              <Link href="/tienda" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#FAF8F2] hover:text-[#C5A46D]">
                Tienda de Ajedrez
              </Link>
              <Link href="/clubes-y-escuelas" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#FAF8F2] hover:text-[#C5A46D]">
                Escuelas y Clubes
              </Link>
              <Link href="/articulos" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#FAF8F2] hover:text-[#C5A46D]">
                Blog &amp; Artículos
              </Link>
              <Link href="/contacto" onClick={() => setMobileMenuOpen(false)} className="block py-2 text-[#FAF8F2] hover:text-[#C5A46D]">
                Contacto
              </Link>
            </nav>

            <div className="pt-4 border-t border-[#1C3454] grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/evaluacion"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-dorado w-full text-center text-xs uppercase tracking-wider py-3 font-extrabold block"
              >
                Evaluar Mi Nivel Gratis
              </Link>
              <Link
                href="/mi-cuenta"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-navy-outline w-full text-center text-xs uppercase tracking-wider py-3 font-bold block"
              >
                Mi Cuenta / Alumnos
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Modal de Búsqueda Global */}
      <GlobalSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
