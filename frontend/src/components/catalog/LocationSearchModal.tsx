import React, { useState, useEffect, useMemo } from 'react';
import { MapPin, Search, X, Check } from 'lucide-react';
import { INDONESIAN_CITIES } from './catalogFilterOptions';

interface LocationSearchModalProps {
  isOpen: boolean;
  selectedLocations: string[];
  onClose: () => void;
  onConfirm: (locations: string[]) => void;
}

export const LocationSearchModal: React.FC<LocationSearchModalProps> = ({
  isOpen,
  selectedLocations,
  onClose,
  onConfirm,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [draftLocations, setDraftLocations] = useState<string[]>(selectedLocations);

  useEffect(() => {
    if (isOpen) {
      setDraftLocations(selectedLocations);
      setSearchTerm('');
    }
  }, [isOpen, selectedLocations]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredCities = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    if (!keyword) return INDONESIAN_CITIES;
    return INDONESIAN_CITIES.filter((city) => city.toLowerCase().includes(keyword));
  }, [searchTerm]);

  if (!isOpen) return null;

  const toggleCity = (city: string) => {
    setDraftLocations((prev) =>
      prev.includes(city) ? prev.filter((item) => item !== city) : [...prev, city]
    );
  };

  const handleSave = () => {
    onConfirm(draftLocations);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
    >
      <div
        className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-600" />
            <h3 id="location-modal-title" className="text-sm font-bold text-slate-900">
              Cari Lokasi Kota
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela pencarian kota"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/70">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari nama kota di Indonesia..."
              className="w-full pl-10 pr-9 py-2.5 text-xs bg-white rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Hapus kata kunci kota"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {draftLocations.length > 0 && (
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-600">
              <span>{draftLocations.length} kota dipilih</span>
              <button
                type="button"
                onClick={() => setDraftLocations([])}
                className="text-blue-600 hover:underline font-semibold"
              >
                Bersihkan pilihan
              </button>
            </div>
          )}
        </div>

        {/* City List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {filteredCities.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className="text-xs font-semibold text-slate-600">Kota tidak ditemukan</p>
              <p className="text-[11px] text-slate-400">
                Coba gunakan kata kunci nama kota lain di Indonesia.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {filteredCities.map((city) => {
                const isChecked = draftLocations.includes(city);
                return (
                  <label
                    key={city}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs cursor-pointer transition-colors ${
                      isChecked
                        ? 'bg-blue-50 text-blue-700 font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleCity(city)}
                      className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="truncate flex-1">{city}</span>
                    {isChecked && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                  </label>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-200/70 transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
          >
            Pilih Lokasi
          </button>
        </div>
      </div>
    </div>
  );
};
