import type { WaterQualityStation } from "../backend.d";

interface StationsMapProps {
  stations: WaterQualityStation[];
  selectedIndex: number;
}

const MAP_BOUNDS = {
  minLat: 24,
  maxLat: 50,
  minLon: -125,
  maxLon: -66,
};

function toPercent(lat: number, lon: number) {
  const x =
    ((lon - MAP_BOUNDS.minLon) / (MAP_BOUNDS.maxLon - MAP_BOUNDS.minLon)) * 100;
  const y =
    ((MAP_BOUNDS.maxLat - lat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * 100;
  return { x, y };
}

const STATION_COLORS = ["#2EC4C3", "#4FA6FF", "#2FD06F"];

export function StationsMap({ stations, selectedIndex }: StationsMapProps) {
  return (
    <div className="relative w-full h-full overflow-hidden rounded-lg">
      <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-label="Monitoring stations map"
      >
        <title>Monitoring Stations Map</title>
        <rect width="100" height="100" fill="#0a1a2e" />

        {[20, 40, 60, 80].map((v) => (
          <g key={`grid-${v}`}>
            <line
              x1={v}
              y1="0"
              x2={v}
              y2="100"
              stroke="rgba(255,255,255,0.04)"
              strokeWidth="0.3"
            />
            <line
              x1="0"
              y1={v}
              x2="100"
              y2={v}
              stroke="rgba(255,255,255,0.04)"
              strokeWidth="0.3"
            />
          </g>
        ))}

        <path
          d="M 8 30 L 12 20 L 18 18 L 28 15 L 38 14 L 50 13 L 60 14 L 70 16 L 78 18 L 83 25 L 85 30 L 82 35 L 88 38 L 90 45 L 87 52 L 85 58 L 80 62 L 76 70 L 70 72 L 65 75 L 60 74 L 55 78 L 50 80 L 44 78 L 38 75 L 30 72 L 22 68 L 18 62 L 12 58 L 8 52 L 6 44 L 7 36 Z"
          fill="rgba(22, 40, 58, 0.9)"
          stroke="rgba(46, 196, 195, 0.2)"
          strokeWidth="0.5"
        />

        <path
          d="M 40 14 L 40 72 M 60 14 L 60 74 M 8 40 L 85 40 M 8 55 L 85 55"
          stroke="rgba(255,255,255,0.04)"
          strokeWidth="0.3"
          strokeDasharray="2,3"
        />

        {stations.map((station, idx) => {
          const pos = toPercent(station.latitude, station.longitude);
          const isSelected = idx === selectedIndex;
          if (!isSelected) return null;
          return (
            <circle
              key={`ripple-${station.name}`}
              cx={pos.x}
              cy={pos.y}
              r="5"
              fill="none"
              stroke={STATION_COLORS[idx % STATION_COLORS.length]}
              strokeWidth="0.4"
              opacity="0.4"
            />
          );
        })}

        {stations.map((station, idx) => {
          const pos = toPercent(station.latitude, station.longitude);
          const color = STATION_COLORS[idx % STATION_COLORS.length];
          const isSelected = idx === selectedIndex;
          return (
            <g key={`marker-${station.name}`}>
              {isSelected && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r="3.5"
                  fill={`${color}22`}
                  stroke={`${color}66`}
                  strokeWidth="0.5"
                />
              )}
              <circle
                cx={pos.x}
                cy={pos.y}
                r={isSelected ? 2 : 1.5}
                fill={color}
                stroke="rgba(255,255,255,0.6)"
                strokeWidth="0.3"
              />
            </g>
          );
        })}
      </svg>

      {stations.map((station, idx) => {
        const pos = toPercent(station.latitude, station.longitude);
        const color = STATION_COLORS[idx % STATION_COLORS.length];
        const isSelected = idx === selectedIndex;
        return (
          <div
            key={`label-${station.name}`}
            className="absolute"
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              transform: "translate(-50%, -150%)",
            }}
          >
            <div
              className="font-medium px-1.5 py-0.5 rounded whitespace-nowrap"
              style={{
                background: isSelected ? `${color}33` : "rgba(10,20,40,0.85)",
                border: `1px solid ${color}${isSelected ? "88" : "44"}`,
                color: isSelected ? color : "rgba(255,255,255,0.7)",
                fontSize: "9px",
                boxShadow: isSelected ? `0 0 8px ${color}44` : "none",
              }}
            >
              {station.name.split(" ").slice(0, 2).join(" ")}
            </div>
          </div>
        );
      })}

      <div
        className="absolute bottom-2 left-2"
        style={{ color: "rgba(255,255,255,0.4)", fontSize: "9px" }}
      >
        ● Active Station
      </div>
    </div>
  );
}
