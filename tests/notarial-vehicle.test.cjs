const {test}=require('node:test');
const assert=require('node:assert/strict');
const V=require('../document-engine/notarial-vehicle.js');
const vehicle={vehicleBrand:'Suzuki',vehicleModel:'Address',vehicleYear:'1994',vehicleColor:'Negro',vehiclePlate:'En trámite',vehicleChassis:'CE47A-135024'};
test('garantía y ejecución conservan datos y numeración del modelo de motocicleta',()=>{
 assert.equal(V.validate(vehicle),null);
 const result=V.compose({vehicle,role:'LA DEUDORA'});
 assert.match(result.guarantee,/LA DEUDORA.*adeuda.*SUZUKI.*ADDRESS.*1994.*NEGRO.*CE47A-135024/s);
 assert.match(result.execution,/extrajudicial.*artículos 83 y siguientes.*45-20/s);
 assert.deepEqual(result.ordinal,{interest:'CUARTO',acceleration:'QUINTO',assets:'SEXTO',public:'SÉPTIMO',domicile:'NOVENO'});
 assert.match(V.compose({vehicle,role:'LOS DEUDORES',plural:true}).guarantee,/LOS DEUDORES.*adeudan/s);
});
test('valida todos los datos sin exigir un chasis de 17 dígitos a modelos antiguos',()=>{
 for(const field of V.fields)assert.equal(V.validate({...vehicle,[field]:''}).field,field);
 for(const year of ['1899','2101','1994.5','abc'])assert.equal(V.validate({...vehicle,vehicleYear:year}).field,'vehicleYear');
 assert.equal(V.validate({...vehicle,vehicleChassis:'AB-123'}),null);
 assert.equal(V.validate({...vehicle,vehicleModel:'x'.repeat(81)}).field,'vehicleModel');
 assert.match(V.compose({vehicle:{...vehicle,vehicleModel:'<script>'},role:'LA DEUDORA'}).guarantee,/&lt;SCRIPT&gt;/);
});
test('las cuatro variantes mantienen independientes la garantía y el codeudor',()=>{
 for(const [variant,guarantee,codebtor]of [['single',false,false],['double',false,true],['vehicle-single',true,false],['vehicle-double',true,true]]){
  assert.equal(V.isVehicleVariant(variant),guarantee);assert.equal(V.hasCodebtor(variant),codebtor);
 }
});
test('reserva medida para firmas completas sin permitir huecos arbitrarios',()=>{
 const {validateDocumentLayout}=require('../document-engine/document-layout-contract.js');
 const pages=[{legalText:'a ',contentBottom:500,pageBottom:950,hasContinuation:true,continuationBottom:500,signatureCount:0,signatureCarry:true},
  {legalText:'b',contentBottom:500,pageBottom:950,signatureCount:1,signatureFirstTop:525,signatureBottom:900}];
 assert.deepEqual(validateDocumentLayout({sourceText:'a b',pages}),[]);
 assert(validateDocumentLayout({sourceText:'a b',pages:[{...pages[0],signatureCarry:false},pages[1]]}).some(x=>x.code==='EXCESSIVE_CONTINUATION_GAP'));
 assert(validateDocumentLayout({sourceText:'a b',pages:[{...pages[0],continuationBottom:400},pages[1]]}).some(x=>x.code==='EXCESSIVE_CONTINUATION_GAP'));
});

test("el registro no se solicita ni se imprime",()=>{ assert.equal(V.fields.includes("vehicleRegistration"),false); assert.doesNotMatch(V.compose({vehicle,role:"EL DEUDOR"}).guarantee,/registro/i); });

test('permite completar el renglón de continuación solo si el relleno permanece en la misma línea',()=>{
 const {validateDocumentLayout}=require('../document-engine/document-layout-contract.js');
 const pages=[{legalText:'a ',contentBottom:900,pageBottom:950,hasContinuation:true,continuationBottom:900,fillCount:1,continuationFillSameLine:true}, {legalText:'b',contentBottom:300,pageBottom:950}];
 assert(!validateDocumentLayout({sourceText:'a b',pages}).some(x=>x.code==='PREMATURE_FILL'));
 assert(validateDocumentLayout({sourceText:'a b',pages:[{...pages[0],continuationFillSameLine:false},pages[1]]}).some(x=>x.code==='PREMATURE_FILL'));
});
