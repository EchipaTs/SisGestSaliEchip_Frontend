// Modelele echipamentelor și dotărilor sălilor, după entitățile din backend
export interface Equipment {
  resourceId: number;
  equipmentType: string;
  serialNumber: string;
}

export interface Feature {
  featureId: number;
  label: string;
}
