((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.FinanNotarialVehicle = api;
})(typeof globalThis === 'object' ? globalThis : this, () => {
  const fields = ['vehicleBrand', 'vehicleModel', 'vehicleYear', 'vehicleColor', 'vehicleRegistration', 'vehiclePlate', 'vehicleChassis'];
  const labels = { vehicleBrand:'marca', vehicleModel:'modelo', vehicleYear:'año de fabricación', vehicleColor:'color', vehicleRegistration:'registro o estado del registro', vehiclePlate:'placa o estado de la placa', vehicleChassis:'chasis' };
  const isVehicleVariant = (variant) => ['vehicle-single', 'vehicle-double'].includes(variant);
  const hasCodebtor = (variant) => ['double', 'vehicle-double'].includes(variant);
  const escape = (value) => String(value ?? '').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  const upper = (value) => escape(String(value || '').trim().toLocaleUpperCase('es-DO'));
  function validate(vehicle) {
    for (const field of fields) {
      if (!String(vehicle[field] || '').trim()) return {field,message:'Completa '+labels[field]+' de la motocicleta en garantía.'};
      if (String(vehicle[field]).length > 80) return {field,message:'El campo '+labels[field]+' no puede superar 80 caracteres.'};
    }
    const year = Number(vehicle.vehicleYear);
    if (!Number.isInteger(year) || year < 1900 || year > 2100) return {field:'vehicleYear',message:'El año de fabricación debe estar entre 1900 y 2100.'};
    return null;
  }
  function compose({vehicle, role, plural = false}) {
    const ordinal = {interest:'CUARTO',acceleration:'QUINTO',assets:'SEXTO',public:'SÉPTIMO',domicile:'NOVENO'};
    const guarantee = `Que, para seguridad y garantía de los valores que <strong>${escape(role)}</strong> ${plural ? 'adeudan' : 'adeuda'} a <strong>EL ACREEDOR</strong>, queda consignada en garantía la motocicleta marca <strong>${upper(vehicle.vehicleBrand)}</strong>, modelo <strong>${upper(vehicle.vehicleModel)}</strong>, año de fabricación <strong>${upper(vehicle.vehicleYear)}</strong>, color <strong>${upper(vehicle.vehicleColor)}</strong>, número de registro <strong>${upper(vehicle.vehicleRegistration)}</strong>, placa No. <strong>${upper(vehicle.vehiclePlate)}</strong>, chasis <strong>${upper(vehicle.vehicleChassis)}</strong>;`;
    const execution = 'Queda establecido que, en caso de incumplimiento de la obligación garantizada o de la violación de cualquiera de las disposiciones establecidas en este acto notarial, <strong>LAS PARTES</strong> consienten que el proceso a ejecutar será por vía extrajudicial, conforme a los artículos 83 y siguientes de la <strong>Ley No. 45-20 sobre Garantías Mobiliarias</strong>;';
    return {ordinal,guarantee,execution};
  }
  return {fields,isVehicleVariant,hasCodebtor,validate,compose};
});
