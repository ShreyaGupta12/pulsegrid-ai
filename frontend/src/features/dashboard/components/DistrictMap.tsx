import "leaflet/dist/leaflet.css";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
} from "react-leaflet";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import { facilities } from "@/data/facilities";
import { useAIStore } from "@/store/ai";

function getColor(status: string) {
  switch (status) {
    case "critical":
      return "#ef4444";

    case "warning":
      return "#f59e0b";

    default:
      return "#22c55e";
  }
}

export default function DistrictMap() {
  const { response } = useAIStore();

  const inventory = response?.results?.inventory;

  const sourceFacility =
    inventory?.data?.action_plan?.source_facility;

  const destinationFacility =
    inventory?.data?.action_plan?.destination_facility;

  return (
    <Card className="rounded-3xl border-slate-800 bg-slate-950 shadow-xl">

      <CardContent className="p-6">

        <div className="flex items-center justify-between mb-6">

          <div>

            <h2 className="text-2xl font-bold">
              District Healthcare Map
            </h2>

            <p className="text-slate-400 mt-1">
              Live operational status across healthcare facilities
            </p>

          </div>

          <Badge className="bg-cyan-600 hover:bg-cyan-600">
            LIVE
          </Badge>

        </div>

        <div
          className="
          h-[520px]
          overflow-hidden
          rounded-3xl
          border
          border-slate-800
          "
        >
          <MapContainer
            center={[26.305, 73.08]}
            zoom={11}
            scrollWheelZoom
            className="h-full w-full"
          >
            <TileLayer
              attribution="© OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {facilities.map((facility) => {
              const highlighted =
                facility.id === sourceFacility ||
                facility.id === destinationFacility;

              return (
                <CircleMarker
                  key={facility.id}
                  center={[
                    facility.lat,
                    facility.lng,
                  ]}
                  radius={highlighted ? 16 : 10}
                  pathOptions={{
                    color: highlighted
                      ? "#38bdf8"
                      : getColor(facility.status),

                    fillColor: highlighted
                      ? "#38bdf8"
                      : getColor(facility.status),

                    fillOpacity: 0.95,

                    weight: highlighted ? 4 : 2,
                  }}
                >
                  <Popup>

                    <div className="space-y-2">

                      <h3 className="font-bold">
                        {facility.name}
                      </h3>

                      <p>
                        Status:
                        <span className="ml-2 font-semibold">
                          {facility.status}
                        </span>
                      </p>

                      {facility.id === sourceFacility && (
                        <Badge className="bg-blue-600">
                          Source Facility
                        </Badge>
                      )}

                      {facility.id ===
                        destinationFacility && (
                        <Badge className="bg-emerald-600">
                          Destination Facility
                        </Badge>
                      )}

                    </div>

                  </Popup>
                </CircleMarker>
              );
            })}
          </MapContainer>
        </div>

        <div
          className="
          mt-6
          flex
          flex-wrap
          gap-6
          text-sm
          "
        >
          <div className="flex items-center gap-2">

            <div className="h-3 w-3 rounded-full bg-green-500" />

            Healthy

          </div>

          <div className="flex items-center gap-2">

            <div className="h-3 w-3 rounded-full bg-yellow-500" />

            Warning

          </div>

          <div className="flex items-center gap-2">

            <div className="h-3 w-3 rounded-full bg-red-500" />

            Critical

          </div>

          <div className="flex items-center gap-2">

            <div className="h-3 w-3 rounded-full bg-sky-400" />

            AI Recommended

          </div>

        </div>

      </CardContent>

    </Card>
  );
}