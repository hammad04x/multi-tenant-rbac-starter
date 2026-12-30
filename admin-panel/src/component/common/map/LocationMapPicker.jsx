import React, { useEffect, useRef, useState, useCallback } from "react";
import { Search, LocateFixed, Maximize2 } from "@/component/common/icons";
import { BaseModal, Button, Input } from "@/component/common";
import { toast } from "@/lib/toast";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [20.5937, 78.9629];

const TILE_LAYERS = {
  street: {
    url: "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}",
    attribution: "&copy; Google",
  },
  satellite: {
    url: "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}",
    attribution: "&copy; Google",
  },
};

function LeafletMapCanvas({
  latitude,
  longitude,
  mapMode,
  setMapMode,
  onPinMove,
  onLocateClick,
  locating,
  onExpandClick,
  heightClass = "h-64",
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileRef = useRef(null);
  const onPinMoveRef = useRef(onPinMove);
  const skipNextMoveEndRef = useRef(false);

  useEffect(() => {
    onPinMoveRef.current = onPinMove;
  }, [onPinMove]);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (!mounted) return;

      const lat = latitude ?? DEFAULT_CENTER[0];
      const lng = longitude ?? DEFAULT_CENTER[1];
      const zoom = latitude != null && longitude != null ? 18 : 5;

      const map = L.map(containerRef.current, { zoomControl: true }).setView([lat, lng], zoom);
      const layer = L.tileLayer(TILE_LAYERS[mapMode].url, {
        attribution: TILE_LAYERS[mapMode].attribution,
        maxZoom: 20,
      }).addTo(map);

      map.on("moveend", () => {
        if (skipNextMoveEndRef.current) {
          skipNextMoveEndRef.current = false;
          return;
        }
        const center = map.getCenter();
        onPinMoveRef.current?.(center.lat, center.lng);
      });

      mapRef.current = map;
      tileRef.current = layer;

      // Ensure tiles render cleanly inside modals
      setTimeout(() => {
        map.invalidateSize();
      }, 220);
    };

    init();

    return () => {
      mounted = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external lat/lng changes (from search, GPS, or full-view modal)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || latitude == null || longitude == null) return;
    const current = map.getCenter();
    const dist = Math.abs(current.lat - latitude) + Math.abs(current.lng - longitude);
    if (dist > 0.00005) {
      skipNextMoveEndRef.current = true;
      map.setView([latitude, longitude], Math.max(map.getZoom(), 17));
    }
  }, [latitude, longitude]);

  // Switch Street / Satellite tiles
  useEffect(() => {
    if (!mapRef.current || !tileRef.current) return;
    tileRef.current.setUrl(TILE_LAYERS[mapMode].url);
  }, [mapMode]);

  return (
    <div className={`relative w-full ${heightClass} rounded-md border border-border-default overflow-hidden`}>
      <div ref={containerRef} className="w-full h-full z-10" />

      {/* Sticky Center Teardrop Pin */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-full z-[400] drop-shadow-md">
        <svg
          width="32"
          height="40"
          viewBox="0 0 32 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M16 0C7.163 0 0 7.163 0 16C0 27.5 16 40 16 40C16 40 32 27.5 32 16C32 7.163 24.837 0 16 0Z"
            fill="var(--color-brand-primary)"
          />
          <circle cx="16" cy="15.5" r="5.5" fill="var(--color-surface-elevated)" />
        </svg>
      </div>

      {/* Street / Satellite Toggle (Top-Right) */}
      <div className="absolute top-2.5 right-2.5 z-[400] flex items-center gap-1 bg-surface-elevated p-1 rounded-md shadow-md border border-border-default">
        <Button
          type="button"
          size="xs"
          variant={mapMode === "street" ? "primary" : "ghost"}
          text="Street"
          onClick={() => setMapMode("street")}
        />
        <Button
          type="button"
          size="xs"
          variant={mapMode === "satellite" ? "primary" : "ghost"}
          text="Satellite"
          onClick={() => setMapMode("satellite")}
        />
      </div>

      {/* Bottom-Right Controls: Full View + Current Location */}
      <div className="absolute bottom-6 right-2.5 z-[400] flex flex-col gap-1.5">
        {onExpandClick && (
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={onExpandClick}
            title="Full View Map"
            aria-label="Full View Map"
            className="shadow-md"
          >
            <Maximize2 size={16} />
          </Button>
        )}
        <Button
          type="button"
          size="icon"
          variant="outline"
          onClick={onLocateClick}
          disabled={locating}
          title="Use Current Location"
          aria-label="Use Current Location"
          className="shadow-md"
        >
          <LocateFixed size={16} className={locating ? "animate-pulse text-brand-primary" : ""} />
        </Button>
      </div>
    </div>
  );
}

export default function LocationMapPicker({
  onLocationSelect,
  latitude,
  longitude,
  mapHeightClass = "h-64",
}) {
  const onSelectRef = useRef(onLocationSelect);
  useEffect(() => {
    onSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  const [mapMode, setMapMode] = useState("satellite");
  const [searchText, setSearchText] = useState("");
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);
  const [isFullView, setIsFullView] = useState(false);

  const reverseGeocode = useCallback(async (lat, lng) => {
    const roundedLat = Number(lat.toFixed(6));
    const roundedLng = Number(lng.toFixed(6));

    // Update coordinates immediately so map & pin stay responsive
    onSelectRef.current?.({ latitude: roundedLat, longitude: roundedLng });

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await res.json();
      const addr = data?.address || {};

      onSelectRef.current?.({
        latitude: roundedLat,
        longitude: roundedLng,
        address: data?.display_name || "",
        landmark: addr.suburb || addr.neighbourhood || addr.road || "",
        city: addr.city || addr.town || addr.village || addr.county || addr.state_district || "",
        state: addr.state || "",
        country: addr.country || "India",
        pincode: addr.postcode || "",
      });
    } catch {
      // Coordinates already updated above
    }
  }, []);

  const handleSearchPlace = async () => {
    if (!searchText.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
          searchText.trim()
        )}&limit=1&addressdetails=1`
      );
      const results = await res.json();
      if (!Array.isArray(results) || results.length === 0) {
        toast.warning({ title: "Location not found", description: "Try a different city or address." });
        return;
      }
      const place = results[0];
      await reverseGeocode(parseFloat(place.lat), parseFloat(place.lon));
    } catch {
      toast.error({ title: "Search failed", description: "Could not look up location." });
    } finally {
      setSearching(false);
    }
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      toast.error({
        title: "Not Supported",
        description: "Geolocation is not supported by your browser.",
      });
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude: lat, longitude: lng, accuracy } = position.coords;
        await reverseGeocode(lat, lng);
        setLocating(false);
        if (accuracy > 200) {
          toast.info({
            title: "Approximate Location",
            description: `Detected within ~${Math.round(accuracy)}m (Wi-Fi/IP). Drag the map to fine-tune the pin.`,
          });
        }
      },
      (err) => {
        setLocating(false);
        toast.error({
          title: "Location Access Denied",
          description:
            err.code === 1
              ? "Please allow location access in your browser to use your current location."
              : "Could not fetch your current location.",
        });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  return (
    <div className="space-y-2.5">
      <div className="flex gap-2">
        <div className="flex-1">
          <Input
            placeholder="Search hotel address, area, or city on map..."
            startIcon={<Search size={15} />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearchPlace();
              }
            }}
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          text="Find"
          loadingText="..."
          isLoading={searching}
          onClick={handleSearchPlace}
        />
      </div>

      {/* Header above map */}
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-text-secondary">Pin Hotel Location</span>
        {latitude != null && longitude != null ? (
          <span className="font-medium text-status-success">
            Pinned ({latitude}, {longitude})
          </span>
        ) : (
          <span className="text-text-muted">Move map to pin exact hotel spot</span>
        )}
      </div>

      <LeafletMapCanvas
        latitude={latitude}
        longitude={longitude}
        mapMode={mapMode}
        setMapMode={setMapMode}
        onPinMove={reverseGeocode}
        onLocateClick={handleUseCurrentLocation}
        locating={locating}
        onExpandClick={() => setIsFullView(true)}
        heightClass={mapHeightClass}
      />

      <p className="text-xs text-text-muted">
        Drag the map so the pin sits directly on your hotel building.
      </p>

      {/* Full View Map Modal */}
      <BaseModal
        isOpen={isFullView}
        onClose={() => setIsFullView(false)}
        title="Select Hotel Location"
        subtitle={
          latitude != null && longitude != null
            ? `Pinned at ${latitude}, ${longitude}`
            : "Move the map to place the pin on your hotel"
        }
        className="!max-w-5xl"
        footer={
          <Button
            type="button"
            variant="primary"
            size="sm"
            text="Confirm Location"
            onClick={() => setIsFullView(false)}
          />
        }
      >
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="flex-1">
              <Input
                placeholder="Search hotel address, area, or city..."
                startIcon={<Search size={15} />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleSearchPlace();
                  }
                }}
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              text="Find"
              loadingText="..."
              isLoading={searching}
              onClick={handleSearchPlace}
            />
          </div>

          {isFullView && (
            <LeafletMapCanvas
              latitude={latitude}
              longitude={longitude}
              mapMode={mapMode}
              setMapMode={setMapMode}
              onPinMove={reverseGeocode}
              onLocateClick={handleUseCurrentLocation}
              locating={locating}
              heightClass="h-[60vh]"
            />
          )}
        </div>
      </BaseModal>
    </div>
  );
}
