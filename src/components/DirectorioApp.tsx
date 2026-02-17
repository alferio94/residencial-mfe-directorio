import { useState, useEffect, useCallback } from 'react';
import { Calle, Casa, Residente } from './directorio.types';
import { fetchCalles, fetchCasasByCalle } from './directorio.api';
import './DirectorioApp.css';

// ---- Sub-components -----------------------------------------------------------

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="dir-search">
      <svg
        className="dir-search__icon"
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
      <input
        className="dir-search__input"
        type="search"
        placeholder="Buscar residente por nombre..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Buscar residente"
      />
      {value && (
        <button
          className="dir-search__clear"
          onClick={() => onChange('')}
          aria-label="Limpiar busqueda"
          type="button"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </div>
  );
}

// ---- Skeleton -----------------------------------------------------------------

function SkeletonCard() {
  return (
    <div className="dir-skeleton" aria-hidden="true">
      <div className="dir-skeleton__title" />
      <div className="dir-skeleton__line" />
      <div className="dir-skeleton__line dir-skeleton__line--short" />
    </div>
  );
}

// ---- Residente Row ------------------------------------------------------------

interface ResidenteRowProps {
  residente: Residente;
}

function ResidenteRow({ residente }: ResidenteRowProps) {
  return (
    <li className="dir-residente">
      <span className="dir-residente__avatar" aria-hidden="true">
        {residente.nombre.charAt(0).toUpperCase()}
        {residente.apellido.charAt(0).toUpperCase()}
      </span>
      <div className="dir-residente__info">
        <span className="dir-residente__name">
          {residente.nombre} {residente.apellido}
        </span>
        <span className="dir-residente__email">{residente.email}</span>
      </div>
      <span className="dir-residente__role" aria-label={`Rol: ${residente.rol}`}>
        {residente.rol}
      </span>
    </li>
  );
}

// ---- Casa Card ----------------------------------------------------------------

interface CasaCardProps {
  casa: Casa;
  searchTerm: string;
}

function CasaCard({ casa, searchTerm }: CasaCardProps) {
  const residentes = casa.usuarios ?? [];

  const filteredResidentes = searchTerm
    ? residentes.filter((r) =>
        `${r.nombre} ${r.apellido}`.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : residentes;

  if (searchTerm && filteredResidentes.length === 0) {
    return null;
  }

  return (
    <article className={`dir-casa ${casa.esta_al_dia ? 'dir-casa--al-dia' : 'dir-casa--pendiente'}`}>
      <header className="dir-casa__header">
        <div className="dir-casa__number-wrap">
          <span className="dir-casa__number">#{casa.numero}</span>
          <span
            className={`dir-casa__badge ${casa.esta_al_dia ? 'dir-casa__badge--ok' : 'dir-casa__badge--pending'}`}
            aria-label={casa.esta_al_dia ? 'Al dia' : 'Pago pendiente'}
          >
            {casa.esta_al_dia ? 'Al dia' : 'Pendiente'}
          </span>
        </div>
        <span className="dir-casa__count">
          {residentes.length} residente{residentes.length !== 1 ? 's' : ''}
        </span>
      </header>

      {filteredResidentes.length > 0 && (
        <ul className="dir-casa__residents" aria-label={`Residentes de casa ${casa.numero}`}>
          {filteredResidentes.map((r) => (
            <ResidenteRow key={r.id} residente={r} />
          ))}
        </ul>
      )}
    </article>
  );
}

// ---- Calle Panel --------------------------------------------------------------

interface CallePanelProps {
  calle: Calle;
  isSelected: boolean;
  onSelect: (id: string) => void;
  casas: Casa[];
  loading: boolean;
  searchTerm: string;
}

function CallePanel({ calle, isSelected, onSelect, casas, loading, searchTerm }: CallePanelProps) {
  const visibleCasas = casas.filter((c) => {
    if (!searchTerm) return true;
    const residentes = c.usuarios ?? [];
    return residentes.some((r) =>
      `${r.nombre} ${r.apellido}`.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div
      className={`dir-calle ${isSelected ? 'dir-calle--selected' : ''}`}
      role="region"
      aria-label={`Calle ${calle.nombre}`}
    >
      <button
        className="dir-calle__trigger"
        onClick={() => onSelect(calle.id)}
        aria-expanded={isSelected}
        aria-controls={`calle-casas-${calle.id}`}
        type="button"
      >
        <div className="dir-calle__title-group">
          <svg
            className="dir-calle__icon"
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          <h3 className="dir-calle__name">{calle.nombre}</h3>
        </div>
        <div className="dir-calle__meta">
          {calle.casas_count !== undefined && (
            <span className="dir-calle__count">
              {calle.casas_count} casa{calle.casas_count !== 1 ? 's' : ''}
            </span>
          )}
          <svg
            className={`dir-calle__chevron ${isSelected ? 'dir-calle__chevron--open' : ''}`}
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>

      {calle.descripcion && !isSelected && (
        <p className="dir-calle__desc">{calle.descripcion}</p>
      )}

      {isSelected && (
        <div
          id={`calle-casas-${calle.id}`}
          className="dir-calle__casas"
        >
          {loading ? (
            <div className="dir-calle__loading" aria-label="Cargando casas" aria-busy="true">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : visibleCasas.length === 0 ? (
            <p className="dir-calle__empty" role="status">
              {searchTerm ? 'Sin coincidencias en esta calle' : 'No hay casas registradas'}
            </p>
          ) : (
            <div className="dir-calle__casas-grid">
              {visibleCasas.map((casa) => (
                <CasaCard key={casa.id} casa={casa} searchTerm={searchTerm} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---- PoC Badge ----------------------------------------------------------------

function PocBadge() {
  return (
    <div className="dir-poc-badge" role="note" aria-label="Informacion de tecnologia">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
      <span>PoC Multifamework: React 19 Web Component en Angular Shell</span>
    </div>
  );
}

// ---- Root App -----------------------------------------------------------------

export function DirectorioApp() {
  const [calles, setCalles] = useState<Calle[]>([]);
  const [selectedCalleId, setSelectedCalleId] = useState<string | null>(null);
  const [casasMap, setCasasMap] = useState<Record<string, Casa[]>>({});
  const [loadingCasasFor, setLoadingCasasFor] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [loadingCalles, setLoadingCalles] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoadingCalles(true);
    fetchCalles()
      .then((data) => {
        setCalles(data);
        setLoadingCalles(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoadingCalles(false);
      });
  }, []);

  const handleCalleSelect = useCallback(
    async (calleId: string) => {
      if (selectedCalleId === calleId) {
        setSelectedCalleId(null);
        return;
      }

      setSelectedCalleId(calleId);

      if (casasMap[calleId]) {
        return;
      }

      setLoadingCasasFor(calleId);
      try {
        const casas = await fetchCasasByCalle(calleId);
        setCasasMap((prev) => ({ ...prev, [calleId]: casas }));
      } catch (_err) {
        setError('No se pudieron cargar las casas. Intentalo de nuevo.');
      } finally {
        setLoadingCasasFor(null);
      }
    },
    [selectedCalleId, casasMap]
  );

  const handleRetry = useCallback(() => {
    setError(null);
    setLoadingCalles(true);
    fetchCalles()
      .then((data) => {
        setCalles(data);
        setLoadingCalles(false);
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoadingCalles(false);
      });
  }, []);

  return (
    <div className="dir-root">
      <header className="dir-header">
        <div className="dir-header__title-row">
          <h1 className="dir-header__title">Directorio Residencial</h1>
          <PocBadge />
        </div>
        <SearchBar value={search} onChange={setSearch} />
      </header>

      <main className="dir-content" id="dir-main" aria-label="Lista de calles y residentes">
        {error && (
          <div className="dir-error" role="alert" aria-live="polite">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>{error}</span>
            <button className="dir-error__retry" onClick={handleRetry} type="button">
              Reintentar
            </button>
          </div>
        )}

        {loadingCalles ? (
          <div className="dir-loading" aria-label="Cargando calles" aria-busy="true">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : calles.length === 0 && !error ? (
          <div className="dir-empty" role="status">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <p className="dir-empty__title">Sin calles registradas</p>
            <p className="dir-empty__subtitle">No hay calles en el directorio todavia</p>
          </div>
        ) : (
          <div className="dir-calles-list" role="list">
            {calles.map((calle) => (
              <div key={calle.id} role="listitem">
                <CallePanel
                  calle={calle}
                  isSelected={selectedCalleId === calle.id}
                  onSelect={handleCalleSelect}
                  casas={casasMap[calle.id] ?? []}
                  loading={loadingCasasFor === calle.id}
                  searchTerm={search}
                />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default DirectorioApp;
