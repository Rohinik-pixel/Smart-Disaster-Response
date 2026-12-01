export type ObjectClass = 'Person' | 'Vehicle' | 'Building' | 'Road' | 'Bridge' | 'FloodedArea';

export type DamageSeverity = 'Severe' | 'Moderate' | 'Minor' | 'Intact';

export interface GeoreferencedDetection {
  id: string;
  objectClass: ObjectClass;
  label: string;
  damageSeverity: DamageSeverity;
  confidence: number;
  bboxPx: [number, number, number, number]; // [x, y, width, height] in 1920x1080 or normalized 0..1000
  latitude: number;
  longitude: number;
  mpeMeters: number;
  sourceSensor: 'UAV RGB' | 'ISRO EO' | 'RISAT SAR' | 'AI Vision';
  timestamp: string;
  note: string;
}

export interface AffectedZonePolygon {
  id: string;
  name: string;
  severity: 'Severe' | 'Moderate';
  waterDepthM: number;
  estimatedPopulation: number;
  coordinates: Array<{ lat: number; lng: number }>;
}

export interface FacilityNode {
  id: string;
  name: string;
  kind: 'Staging Depot' | 'Medical Center' | 'Helipad' | 'Affected Sector';
  latitude: number;
  longitude: number;
  status: 'Operational' | 'Constrained' | 'Priority Target';
}

export interface DisasterScenario {
  id: string;
  title: string;
  regionLabel: string;
  sensorSummary: string;
  center: { lat: number; lng: number };
  zoom: number;
  uavFlightPath: Array<{ lat: number; lng: number }>;
  affectedZones: AffectedZonePolygon[];
  facilities: FacilityNode[];
  detections: GeoreferencedDetection[];
}

export interface VisionDetectionItem {
  label: string;
  objectClass: string;
  damageSeverity: string;
  confidence: number;
  bbox: [number, number, number, number]; // [ymin, xmin, ymax, xmax] 0-1000
  assessmentNote: string;
}

export interface VisionAssessResponse {
  sceneSummary: string;
  inundationEstimatePct: number;
  recommendedPriority: string;
  detections: VisionDetectionItem[];
}

export interface AgenticPlanResponse {
  executiveBrief: string;
  recommendedSensorMode: string;
  agents: {
    imageInterpretation: {
      summary: string;
      keySignals: string[];
    };
    damageAnalysis: {
      summary: string;
      criticalAssetsImpacted: string[];
    };
    spatialReasoning: {
      summary: string;
      accessConstraints: string[];
    };
    prioritization: Array<{
      rank: string;
      sectorName: string;
      riskIndex: number;
      rationale: string;
    }>;
    responsePlanning: Array<{
      unitAssigned: string;
      targetLocation: string;
      actionDirective: string;
      explainableJustification: string;
      estimatedWindow: string;
    }>;
  };
}

export interface GlossaryTerm {
  term: string;
  category: 'Sensing' | 'Geospatial' | 'AI & Edge' | 'Operations';
  definition: string;
}
