import type { GeoreferencedDetection } from '../types/disaster';
import { ADYAR_GEOFENCE } from '../data/disasterScenarios';

export function buildGeoJSON(detections: GeoreferencedDetection[], scenarioName: string) {
  return {
    type: 'FeatureCollection',
    name: scenarioName,
    metadata: {
      system: 'AegisGeo',
      positioning_system: 'ISRO_NavIC_IRNSS_L1_L5_S',
      location_map: 'Google Maps Platform',
      geofence_region: ADYAR_GEOFENCE.regionName,
      generatedAt: new Date().toISOString(),
    },
    features: detections.map((d) => ({
      type: 'Feature',
      id: d.id,
      geometry: {
        type: 'Point',
        coordinates: [d.longitude, d.latitude],
      },
      properties: {
        objectClass: d.objectClass,
        label: d.label,
        damageSeverity: d.damageSeverity,
        confidence: d.confidence,
        bboxPx: d.bboxPx,
        mpeMeters: d.mpeMeters,
        positioningSystem: 'ISRO_NavIC_IRNSS_L1_L5_S',
        sourceSensor: d.sourceSensor,
        timestamp: d.timestamp,
        note: d.note,
      },
    })),
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCSV(detections: GeoreferencedDetection[]): string {
  const headers = [
    'id',
    'object_class',
    'label',
    'damage_severity',
    'confidence',
    'bbox_x',
    'bbox_y',
    'bbox_w',
    'bbox_h',
    'navic_latitude',
    'navic_longitude',
    'mpe_meters',
    'positioning_system',
    'source_sensor',
    'timestamp',
    'assessment_note',
  ];

  const rows = detections.map((d) =>
    [
      d.id,
      d.objectClass,
      d.label,
      d.damageSeverity,
      d.confidence.toFixed(2),
      d.bboxPx[0],
      d.bboxPx[1],
      d.bboxPx[2],
      d.bboxPx[3],
      d.latitude.toFixed(6),
      d.longitude.toFixed(6),
      d.mpeMeters.toFixed(2),
      'ISRO_NavIC_IRNSS_L1_L5_S',
      d.sourceSensor,
      d.timestamp,
      d.note,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

export function triggerFileDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
