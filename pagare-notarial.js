(() => {
  "use strict";

  window.installNotarialPromissory = function installNotarialPromissory() {
    const menu = document.querySelector("#formalMenuCards");
    const shell = document.querySelector(".app-shell");
    if (!menu || !shell || document.querySelector("#documentWorkspace-notarial-promissory")) return;

    const NOTARY = {
      displayName: "Licda. Deyanira Mercedes Holguín",
      legalName: "LICDA. DEYANIRA HOLGUÍN FLORENCIO",
      role: "Abogada Notaria Pública de los del número para el Municipio de La Vega",
      license: "4927",
      id: "047-0083161-5",
      office: "número 46, alto, de la avenida García Godoy, ciudad de La Vega"
    };
    const WITNESSES = [
      { name: "DARLYN MOISÉS CONCEPCIÓN MONCIÓN", id: "402-2585057-3", address: "calle Principal, casa sin número, Guarionex, La Vega" },
      { name: "WILSON DE JESÚS CÁCERES PÁEZ", id: "402-2544983-0", address: "calle Principal, casa sin número, sector La Planta, La Vega" }
    ];
    const CREDITORS = {
      jose: { name: "JOSÉ ANÍBAL MORONTA MEJÍA", id: "402-2659780-1", address: "CALLE JOSÉ CABRERA, ESQUINA JOAQUÍN GÓMEZ, VILLA ROSA, LA VEGA" },
      jarvis: { name: "JARVIS MIGUEL MORONTA MEJÍA", id: "402-2521663-5", address: "CALLE JOSÉ MARTÍ NÚMERO 85, SECTOR EL HATICO, LA VEGA" }
    };
    const PROVINCES = ["Azua", "Bahoruco", "Barahona", "Dajabón", "Distrito Nacional", "Duarte", "El Seibo", "Elías Piña", "Espaillat", "Hato Mayor", "Hermanas Mirabal", "Independencia", "La Altagracia", "La Romana", "La Vega", "María Trinidad Sánchez", "Monseñor Nouel", "Monte Cristi", "Monte Plata", "Pedernales", "Peravia", "Puerto Plata", "Samaná", "San Cristóbal", "San José de Ocoa", "San Juan", "San Pedro de Macorís", "Sánchez Ramírez", "Santiago", "Santiago Rodríguez", "Santo Domingo", "Valverde"];

    const escape = (value) => String(value ?? "").replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]);
    const numeric = (value) => Number(String(value ?? "").replace(/[^\d,.-]/g, "").replaceAll(",", "")) || 0;
    const money = (value) => `RD$${new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(numeric(value))}`;
    const today = () => new Intl.DateTimeFormat("en-CA", { timeZone:"America/Santo_Domingo",year:"numeric",month:"2-digit",day:"2-digit" }).format(new Date());
    const cedula = (value) => {
      const digits = String(value || "").replace(/\D/g, "").slice(0, 11);
      if (digits.length <= 3) return digits;
      if (digits.length <= 10) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
      return `${digits.slice(0, 3)}-${digits.slice(3, 10)}-${digits.slice(10)}`;
    };
    const optionList = (items, selected = "") => items.map((item) => `<option${item === selected ? " selected" : ""}>${escape(item)}</option>`).join("");

    const button = document.createElement("button");
    button.type = "button";
    button.className = "workspace-choice workspace-choice--document workspace-choice--notarial";
    button.dataset.toolLabel = "Notarial";
    button.dataset.workspaceTarget = "notarial-promissory";
    button.innerHTML = '<span><i class="fa-solid fa-stamp"></i></span><b>Pagaré notarial</b><small>Auténtico · uno o dos deudores</small><em>Preparar pagaré <i class="fa-solid fa-arrow-right"></i></em>';
    menu.append(button);

    const workspace = document.createElement("section");
    workspace.className = "workspace document-workspace notarial-workspace";
    workspace.id = "documentWorkspace-notarial-promissory";
    workspace.dataset.workspaceTitle = "Pagaré notarial";
    workspace.hidden = true;
    workspace.innerHTML = `
      <header class="notarial-hero">
        <div class="notarial-seal"><img src="escudo-notarial.png" alt="Escudo de la República Dominicana"></div>
        <div class="notarial-hero-copy"><div class="notarial-brandline"><b>M&amp;M Inversiones</b><i aria-hidden="true"></i><b>VegaMotors</b></div><p>Formalización notarial</p><h2>Pagaré notarial auténtico</h2><span>Plantillas para un deudor o deudor principal con codeudor, basadas en el modelo suministrado.</span></div>
        <div class="notarial-state"><i class="fa-solid fa-user-shield"></i><span>Sesión temporal<br><b>No guarda datos</b></span></div>
      </header>
      <nav class="notarial-progress" aria-label="Etapas del pagaré">
        <button class="is-active" type="button" data-notarial-step="1" aria-current="step" aria-controls="notarialPanelControl"><b>1</b><span><strong>Control</strong><small>Acto y folios</small></span></button>
        <button type="button" data-notarial-step="2" aria-controls="notarialPanelPeople"><b>2</b><span><strong>Personas</strong><small>Comparecientes</small></span></button>
        <button type="button" data-notarial-step="3" aria-controls="notarialPanelTerms"><b>3</b><span><strong>Condiciones</strong><small>Capital y cuotas</small></span></button>
        <button type="button" data-notarial-step="4" aria-controls="notarialPanelReview"><b>4</b><span><strong>Revisión</strong><small>Validar e imprimir</small></span></button>
      </nav>
      <div class="notarial-desk" data-notarial-desk>
      <div class="notarial-editor" data-notarial-editor>
      <form class="notarial-form" id="notarialPromissoryForm" novalidate autocomplete="off">
        <section class="notarial-template-picker" aria-label="Modalidades de pagaré notarial">
          <header><span>Plantilla del documento</span><b>Selecciona solo modalidades revisadas</b></header>
          <div>
            <button type="button" class="notarial-template-option is-active" data-notarial-variant="single" aria-current="true"><i class="fa-solid fa-user"></i><span><b>Un deudor</b><small>Disponible · modelo auténtico</small></span><em>Activa</em></button>
            <button type="button" class="notarial-template-option" data-notarial-variant="double"><i class="fa-solid fa-user-group"></i><span><b>Dos deudores</b><small>Principal + codeudor</small></span><em>Elegir</em></button>
            <button type="button" class="notarial-template-option" data-notarial-variant="vehicle-single"><i class="fa-solid fa-motorcycle"></i><span><b>Un deudor + motocicleta</b><small>Garantía de la motocicleta</small></span><em>Elegir</em></button>
            <button type="button" class="notarial-template-option" data-notarial-variant="vehicle-double"><i class="fa-solid fa-car-side"></i><span><b>Deudor y codeudor + motocicleta</b><small>Dos comparecientes y garantía</small></span><em>Elegir</em></button>
          </div>
        </section>
        <aside class="notarial-operation-strip" data-notarial-operation-strip aria-label="Resumen vivo de la operación">
          <div><span>Acto</span><strong data-desk-summary="act">Sin número</strong><small data-desk-detail="folio">Folio pendiente</small></div>
          <div><span data-debtor-count-label>Deudor</span><strong data-desk-summary="debtor">Sin identificar</strong><small data-desk-detail="identity">Cédula pendiente</small></div>
          <div><span>Capital</span><strong data-desk-summary="principal">RD$0.00</strong><small data-desk-detail="term">Sin plazo</small></div>
          <div class="is-accent"><span>Cuota estimada</span><strong data-desk-summary="payment">RD$0.00</strong><small data-desk-detail="frequency">Mensual</small></div>
        </aside>
        <section class="notarial-section" id="notarialPanelControl" data-notarial-panel="1">
          <div class="notarial-section-heading"><span>01</span><div><p>Protocolo</p><h3>Control del acto</h3></div></div>
          <div class="application-fields four-columns">
            <label>Número de acto <input name="actNumber" type="number" min="1" required placeholder="Ej. 321"></label>
            <label>Folio inicial <input name="folioStart" type="number" min="1" required placeholder="Ej. 614"></label>
            <label>Folio final · automático <input name="folioEnd" type="number" min="1" readonly aria-label="Folio final calculado automáticamente"></label>
            <label>Fecha del acto <input name="actDate" type="date" required></label>
            <label>Municipio <input name="actCity" required value="La Vega"></label>
            <label>Provincia <select name="actProvince" required>${optionList(PROVINCES, "La Vega")}</select></label>
            <label class="span-two">Tipografía del pagaré <select name="printFont" required><option value="courier">Courier New · estilo del original</option><option value="times">Times New Roman · clásico jurídico</option><option value="georgia">Georgia · formal y legible</option><option value="arial">Arial · limpio y moderno</option><option value="myriad">Myriad Pro · si está instalada; si no, Arial</option></select></label>
          </div>
          <aside class="notarial-fixed-data"><i class="fa-solid fa-scale-balanced"></i><div><b>${escape(NOTARY.displayName)}</b><span>${escape(NOTARY.role)} · Colegiatura ${escape(NOTARY.license)}</span></div><small>Notaria y testigos precargados desde el modelo suministrado.</small></aside>
        </section>

        <section class="notarial-section" id="notarialPanelPeople" data-notarial-panel="2" hidden>
          <div class="notarial-section-heading"><span>02</span><div><p>Comparecientes</p><h3>Acreedor y deudores</h3></div></div>
          <fieldset class="creditor-selector">
            <legend>Selecciona el acreedor</legend>
            <label><input name="creditorKey" type="radio" value="jose" checked><span><i class="fa-solid fa-user-tie"></i><b>José Aníbal</b><small>Perfil completo del modelo</small></span></label>
            <label><input name="creditorKey" type="radio" value="jarvis"><span><i class="fa-solid fa-user-tie"></i><b>Jarvis Miguel</b><small>Perfil completo del acreedor</small></span></label>
          </fieldset>
          <div class="application-fields four-columns creditor-profile">
            <label class="span-two">Nombre legal del acreedor <input name="creditorName" required></label>
            <label>Cédula <input name="creditorId" readonly></label>
            <label>Calidad <input value="Dominicano · mayor de edad · soltero · empresario" readonly></label>
            <label class="span-two">Domicilio del acreedor <input name="creditorAddress" readonly></label>
          </div>
          <div class="notarial-subheading"><span>Primer deudor</span><small>Los campos con listas reducen errores de redacción.</small></div>
          <div class="application-fields four-columns">
            <label class="span-two">Nombre completo <input name="debtorName" required placeholder="Nombre y apellidos"></label>
            <label>Cédula <input name="debtorId" inputmode="numeric" required placeholder="000-0000000-0"></label>
            <label>Tratamiento <select name="debtorGender" required><option value="male">Señor</option><option value="female">Señora</option></select></label>
            <label>Nacionalidad <select name="debtorNationality" required>${optionList(["Dominicano(a)", "Haitiano(a)", "Venezolano(a)", "Colombiano(a)", "Estadounidense", "Otro"], "Dominicano(a)")}</select></label>
            <label>Estado civil <select name="debtorCivilStatus" required>${optionList(["Soltero(a)", "Casado(a)", "Unión libre", "Divorciado(a)", "Viudo(a)"], "Soltero(a)")}</select></label>
            <label>Ocupación <select name="debtorOccupation" required>${optionList(["Empleado(a) privado(a)", "Empleado(a) público(a)", "Comerciante", "Empresario(a)", "Independiente", "Profesional", "Ama de casa", "Pensionado(a)", "Otra"], "Empleado(a) privado(a)")}</select></label>
            <label>Otra ocupación <input name="debtorOccupationOther" placeholder="Solo si elegiste Otra"></label>
            <label class="span-two">Dirección o calle <input name="debtorAddress" required placeholder="Ej. Calle Principal"></label>
            <label>Número de casa <input name="debtorHouseNumber" required placeholder="Ej. 24 o S/N"></label>
            <label>Sector <input name="debtorSector" required placeholder="Sector o paraje"></label>
            <label>Ciudad <input name="debtorCity" required value="La Vega"></label>
            <label>Provincia <select name="debtorProvince" required>${optionList(PROVINCES, "La Vega")}</select></label>
          </div>
          <div data-codebtor-section hidden>
            <div class="notarial-subheading"><span>Segundo deudor · codeudor</span><small>Se identificarán sus generales y su firma por separado.</small></div>
            <div class="application-fields four-columns">
              <label class="span-two">Nombre completo <input name="codebtorName" placeholder="Nombre y apellidos"></label>
              <label>Cédula <input name="codebtorId" inputmode="numeric" placeholder="000-0000000-0"></label>
              <label>Tratamiento <select name="codebtorGender"><option value="male">Señor</option><option value="female">Señora</option></select></label>
              <label>Nacionalidad <select name="codebtorNationality">${optionList(["Dominicano(a)", "Haitiano(a)", "Venezolano(a)", "Colombiano(a)", "Estadounidense", "Otro"], "Dominicano(a)")}</select></label>
              <label>Estado civil <select name="codebtorCivilStatus">${optionList(["Soltero(a)", "Casado(a)", "Unión libre", "Divorciado(a)", "Viudo(a)"], "Soltero(a)")}</select></label>
              <label>Ocupación <select name="codebtorOccupation">${optionList(["Empleado(a) privado(a)", "Empleado(a) público(a)", "Comerciante", "Empresario(a)", "Independiente", "Profesional", "Ama de casa", "Pensionado(a)", "Otra"], "Empleado(a) privado(a)")}</select></label>
              <label>Otra ocupación <input name="codebtorOccupationOther" placeholder="Solo si elegiste Otra"></label>
              <label class="span-two">Dirección o calle <input name="codebtorAddress" placeholder="Ej. Calle Principal"></label>
              <label>Número de casa <input name="codebtorHouseNumber" placeholder="Ej. 24 o S/N"></label>
              <label>Sector <input name="codebtorSector" placeholder="Sector o paraje"></label>
              <label>Ciudad <input name="codebtorCity" value="La Vega"></label>
              <label>Provincia <select name="codebtorProvince">${optionList(PROVINCES, "La Vega")}</select></label>
            </div>
          </div>
        </section>

        <section class="notarial-section" id="notarialPanelTerms" data-notarial-panel="3" hidden>
          <div class="notarial-section-heading"><span>03</span><div><p>Obligación</p><h3>Condiciones financieras</h3></div></div>
          <div class="application-fields four-columns">
            <label>Capital prestado <span class="currency-input"><b>RD$</b><input name="principal" inputmode="decimal" required placeholder="0.00"></span></label>
            <label>Tasa por período (%) <input name="rate" type="number" min="0" step="0.01" required placeholder="0.00"></label>
            <label>Modalidad <select name="frequency" required><option value="monthly">Mensual</option><option value="biweekly">Quincenal</option><option value="weekly">Semanal</option></select></label>
            <label>Cantidad de cuotas <input name="installments" type="number" min="1" required placeholder="Ej. 6"></label>
            <label class="span-two">Método de cálculo <select name="calculationMode" required><option value="absolute">Saldo absoluto</option><option value="declining">Saldo insoluto · cuota fija</option><option value="bullet">Interés periódico y capital al término</option></select></label>
            <label>Cuota acordada (RD$) · opcional<input name="agreedPayment" type="number" min="0" step="0.01" placeholder="Vacío: usar cuota calculada"></label>
            <label>Fecha de desembolso <input name="disbursementDate" type="date" required></label>
            <label>Primera cuota <input name="firstDueDate" type="date" required></label>
            <label>Fecha final · automática <input name="finalDueDate" type="date" readonly aria-label="Fecha final calculada automáticamente"></label>
            <label>Mora mensual pactada (%) <input name="lateRate" type="number" min="0" step="0.01" required placeholder="Escribe la tasa acordada"></label>
          </div>
          <fieldset class="notarial-vehicle-fields" data-notarial-vehicle hidden><legend>Motocicleta en garantía</legend>
            <p>Identifica la unidad del contrato. En la placa puedes escribir el número o su estado real, como En trámite.</p>
            <div class="application-fields four-columns">
              <label>Marca <input name="vehicleBrand" maxlength="80" placeholder="Marca de la motocicleta"></label>
              <label>Modelo <input name="vehicleModel" maxlength="80" placeholder="Modelo exacto"></label>
              <label>Año de fabricación <input name="vehicleYear" type="number" min="1900" max="2100" step="1"></label>
              <label>Color <input name="vehicleColor" maxlength="80"></label>
              <label>Placa o estado <input name="vehiclePlate" maxlength="80" placeholder="Número o En trámite"></label>
              <label class="span-two">Chasis <input name="vehicleChassis" maxlength="80" placeholder="Transcribe el chasis completo"></label>
            </div>
          </fieldset>
          <aside class="notarial-calculation" aria-live="polite">
            <div><span>Cuota regular</span><strong data-calc="payment">RD$0.00</strong></div>
            <div><span>Interés total</span><strong data-calc="interest">RD$0.00</strong></div>
            <div><span>Total comprometido</span><strong data-calc="total">RD$0.00</strong></div>
            <div><span>Último vencimiento</span><strong data-calc="due">—</strong></div>
            <p data-calc="note">Completa capital, tasa y cuotas para validar la operación.</p>
          </aside>
          <p class="notarial-guarantee-note"><i class="fa-solid fa-shield-halved"></i><span><b>Cláusula patrimonial conservada.</b> El pagaré mantendrá el compromiso de bienes universales y la renuncia indicada en el modelo aprobado.</span></p>
        </section>

        <section class="notarial-section notarial-review-section" id="notarialPanelReview" data-notarial-panel="4" hidden>
          <h3>Vista previa y márgenes de impresión</h3><p>Hoja Carta · Ajusta los márgenes en milímetros; la vista previa se actualiza antes de imprimir.</p>
          <div class="application-fields four-columns">
          <label>Superior (mm)<input name="marginTop" type="number" min="8" max="25" step="0.1" value="12.7"></label>
          <label>Inferior (mm)<input name="marginBottom" type="number" min="8" max="25" step="0.1" value="12.7"></label>
          <label>Izquierdo (mm)<input name="marginLeft" type="number" min="8" max="25" step="0.1" value="15.7"></label>
          <label>Derecho (mm)<input name="marginRight" type="number" min="8" max="25" step="0.1" value="15.7"></label>
          </div>
          <div class="notarial-section-heading"><span>04</span><div><p>Control final</p><h3>Revisión antes de imprimir</h3></div></div>
          <div class="notarial-review" aria-live="polite">
            <div><span>Acto y folios</span><strong data-review="control">Pendiente</strong></div>
            <div><span>Acreedor</span><strong data-review="creditor">José Aníbal Moronta Mejía</strong></div>
            <div><span data-review-debtor-label>Deudor</span><strong data-review="debtor">Pendiente</strong></div>
            <div><span>Obligación</span><strong data-review="loan">Pendiente</strong></div>
            <div data-notarial-review-vehicle hidden><span>Motocicleta en garantía</span><strong data-review="vehicle">Pendiente</strong></div>
          </div>
          <div class="notarial-warning"><i class="fa-solid fa-triangle-exclamation"></i><span><b>Borrador sujeto a revisión notarial.</b> El sistema prepara el texto y verifica las cifras; la notaria conserva el control del protocolo, la lectura, las firmas y la expedición.</span></div>
        </section>

        <nav class="notarial-flow-controls" aria-label="Navegación del formulario">
          <button class="quiet-btn" type="button" data-notarial-back hidden><i class="fa-solid fa-arrow-left"></i> Anterior</button>
          <div><b data-notarial-stage-name>Control del acto</b><small data-notarial-stage-help>Completa la identificación del instrumento.</small></div>
          <button class="primary-btn" type="button" data-notarial-next>Continuar <i class="fa-solid fa-arrow-right"></i></button>
        </nav>
        <section class="notarial-actions" data-notarial-final-actions hidden>
          <div><i class="fa-solid fa-lock"></i><span><b>Datos temporales</b><small>La información se elimina al limpiar o cerrar esta página.</small></span></div>
          <aside><button class="quiet-btn" type="button" data-notarial-clear><i class="fa-solid fa-eraser"></i> Limpiar</button><button class="primary-btn" type="button" data-notarial-print><i class="fa-solid fa-print"></i> Revisar e imprimir</button></aside>
          <p class="application-status" data-notarial-status aria-live="polite">Completa las cuatro secciones para preparar el pagaré.</p>
          <small class="notarial-print-help">Al imprimir: papel Carta, escala 100 % y encabezados/pies del navegador desactivados.</small>
        </section>
      </form>
      </div>
      <aside class="notarial-preview-panel" data-notarial-preview aria-label="Vista previa del pagaré">
        <header class="notarial-preview-toolbar">
          <div><span>Documento en vivo</span><h3>Vista previa Carta</h3></div>
          <strong data-preview-state><i class="fa-solid fa-pen-ruler"></i> Borrador</strong>
        </header>
        <div class="notarial-preview-alert" data-preview-alert aria-live="polite"><i class="fa-solid fa-circle-info"></i><span>Completa los datos; el documento se actualiza automáticamente.</span></div>
        <div class="notarial-preview-viewport" data-preview-viewport>
          <div class="notarial-preview-pages notarial-print-report is-measuring" data-preview-pages data-current-page="1"></div>
        </div>
        <nav class="notarial-preview-nav" aria-label="Páginas de la vista previa">
          <button type="button" data-preview-previous aria-label="Página anterior"><i class="fa-solid fa-chevron-left"></i></button>
          <button type="button" data-preview-next aria-label="Página siguiente"><i class="fa-solid fa-chevron-right"></i></button>
        </nav>
        <footer><i class="fa-solid fa-shield-check"></i><span>La vista previa y la impresión usan el mismo texto, cálculos y paginación.</span></footer>
      </aside>
      </div>`;
    shell.append(workspace);

    const report = document.createElement("section");
    report.className = "document-print-report notarial-print-report";
    report.id = "notarialPromissoryPrintReport";
    report.setAttribute("aria-label", "Pagaré notarial imprimible");
    document.body.append(report);

    const form = workspace.querySelector("form");
    const status = form.querySelector("[data-notarial-status]");
    const previewPanel = workspace.querySelector("[data-notarial-preview]");
    const previewViewport = previewPanel.querySelector("[data-preview-viewport]");
    const previewPages = previewPanel.querySelector("[data-preview-pages]");
    const previewState = previewPanel.querySelector("[data-preview-state]");
    const previewAlert = previewPanel.querySelector("[data-preview-alert]");
    const previewPrevious = previewPanel.querySelector("[data-preview-previous]");
    const previewNext = previewPanel.querySelector("[data-preview-next]");
    const stepButtons = [...workspace.querySelectorAll("[data-notarial-step]")];
    const stepPanels = [...form.querySelectorAll("[data-notarial-panel]")];
    const backButton = form.querySelector("[data-notarial-back]");
    const nextButton = form.querySelector("[data-notarial-next]");
    const finalActions = form.querySelector("[data-notarial-final-actions]");
    const stageName = form.querySelector("[data-notarial-stage-name]");
    const stageHelp = form.querySelector("[data-notarial-stage-help]");
    let currentPreviewPage = 1;
    let currentFormStep = 1;
    let notarialVariant = "single";
    let previewTimer = 0;
    let previewRevision = 0;
    const creditorName = form.elements.creditorName;
    const creditorId = form.elements.creditorId;
    const creditorAddress = form.elements.creditorAddress;

    const value = (name) => String(form.elements[name]?.value || "").trim();
    const hasCodebtor = () => FinanNotarialVehicle.hasCodebtor(notarialVariant);
    const hasVehicle = () => FinanNotarialVehicle.isVehicleVariant(notarialVariant);
    const vehicleValues = () => Object.fromEntries(FinanNotarialVehicle.fields.map(name => [name,value(name)]));
    const codebtorFields = ["codebtorName", "codebtorId", "codebtorNationality", "codebtorCivilStatus", "codebtorOccupation", "codebtorAddress", "codebtorHouseNumber", "codebtorSector", "codebtorCity", "codebtorProvince"];
    const FORM_STAGES = {
      1: { name: "Control del acto", help: "Completa la identificación del instrumento.", fields: ["actNumber", "folioStart", "actDate", "actCity", "actProvince", "printFont"] },
      2: { name: "Comparecientes", help: "Identifica al acreedor y al deudor sin repetir datos.", fields: ["creditorName", "creditorId", "creditorAddress", "debtorName", "debtorId", "debtorNationality", "debtorCivilStatus", "debtorOccupation", "debtorAddress", "debtorHouseNumber", "debtorSector", "debtorCity", "debtorProvince"] },
      3: { name: "Condiciones financieras", help: "Define capital, tasa, calendario y desembolso.", fields: ["principal", "rate", "frequency", "installments", "calculationMode", "disbursementDate", "firstDueDate", "lateRate"] },
      4: { name: "Revisión final", help: "Confirma el resumen y revisa el documento antes de imprimir.", fields: [] }
    };
    const fieldIsComplete = (name) => Boolean(value(name));
    const stageIsComplete = (step) => step === 4 ? !validate() : FORM_STAGES[step].fields.every(fieldIsComplete) && (step !== 2 || !hasCodebtor() || codebtorFields.every(fieldIsComplete)) && (step !== 3 || !hasVehicle() || !FinanNotarialVehicle.validate(vehicleValues()));

    function selectVariant(variant) {
      if (!["single", "double", "vehicle-single", "vehicle-double"].includes(variant)) return;
      notarialVariant = variant;
      form.querySelector("[data-codebtor-section]").hidden = !hasCodebtor();
      form.querySelector("[data-notarial-vehicle]").hidden = !hasVehicle();
      form.querySelector("[data-notarial-review-vehicle]").hidden = !hasVehicle();
      FinanNotarialVehicle.fields.forEach(name => {form.elements[name].required=hasVehicle();form.elements[name].disabled=!hasVehicle();});
      form.querySelectorAll("[data-notarial-variant]").forEach((item) => {
        if (item.disabled) return;
        const active = item.dataset.notarialVariant === variant;
        item.classList.toggle("is-active", active);
        if (active) item.setAttribute("aria-current", "true"); else item.removeAttribute("aria-current");
        item.querySelector("em").textContent = active ? "Activa" : "Elegir";
      });
      form.querySelector("[data-debtor-count-label]").textContent = hasCodebtor() ? "Deudores" : "Deudor";
      form.querySelector("[data-review-debtor-label]").textContent = hasCodebtor() ? "Deudores" : "Deudor";
      FORM_STAGES[2].help = hasCodebtor() ? "Identifica al deudor principal y al codeudor." : "Identifica al acreedor y al deudor sin repetir datos.";
      if (currentFormStep === 2) stageHelp.textContent = FORM_STAGES[2].help;
      updateReview();
      queueLivePreview();
    }

    function setFormStep(requestedStep, focusHeading = false) {
      currentFormStep = Math.min(Math.max(Number(requestedStep) || 1, 1), 4);
      stepPanels.forEach((panel) => { panel.hidden = Number(panel.dataset.notarialPanel) !== currentFormStep; });
      stepButtons.forEach((button) => {
        const step = Number(button.dataset.notarialStep);
        button.classList.toggle("is-active", step === currentFormStep);
        button.classList.toggle("is-complete", stageIsComplete(step));
        if (step === currentFormStep) button.setAttribute("aria-current", "step"); else button.removeAttribute("aria-current");
      });
      backButton.hidden = currentFormStep === 1;
      nextButton.hidden = currentFormStep === 4;
      finalActions.hidden = currentFormStep !== 4;
      stageName.textContent = FORM_STAGES[currentFormStep].name;
      stageHelp.textContent = FORM_STAGES[currentFormStep].help;
      if (focusHeading) stepPanels.find((panel) => !panel.hidden)?.querySelector("h3")?.focus({ preventScroll: true });
    }
    const integerWords = (raw) => {
      const n = Math.max(0, Math.floor(Number(raw) || 0));
      const units = ["CERO", "UNO", "DOS", "TRES", "CUATRO", "CINCO", "SEIS", "SIETE", "OCHO", "NUEVE", "DIEZ", "ONCE", "DOCE", "TRECE", "CATORCE", "QUINCE", "DIECISÉIS", "DIECISIETE", "DIECIOCHO", "DIECINUEVE"];
      const tens = ["", "", "VEINTE", "TREINTA", "CUARENTA", "CINCUENTA", "SESENTA", "SETENTA", "OCHENTA", "NOVENTA"];
      const hundreds = ["", "CIENTO", "DOSCIENTOS", "TRESCIENTOS", "CUATROCIENTOS", "QUINIENTOS", "SEISCIENTOS", "SETECIENTOS", "OCHOCIENTOS", "NOVECIENTOS"];
      const specialTwenties = { 21: "VEINTIUNO", 22: "VEINTIDÓS", 23: "VEINTITRÉS", 26: "VEINTISÉIS" };
      const under100 = (x) => x < 20 ? units[x] : x < 30 ? (x === 20 ? "VEINTE" : specialTwenties[x] || `VEINTI${units[x - 20]}`) : `${tens[Math.floor(x / 10)]}${x % 10 ? ` Y ${units[x % 10]}` : ""}`;
      const under1000 = (x) => x === 100 ? "CIEN" : x < 100 ? under100(x) : `${hundreds[Math.floor(x / 100)]}${x % 100 ? ` ${under100(x % 100)}` : ""}`;
      const apocope = (words) => words.replace(/VEINTIUNO$/, "VEINTIÚN").replace(/ Y UNO$/, " Y UN").replace(/UNO$/, "UN");
      if (n < 1000) return under1000(n);
      if (n < 1000000) {
        const thousands = Math.floor(n / 1000);
        const rest = n % 1000;
        return `${thousands === 1 ? "MIL" : `${apocope(under1000(thousands))} MIL`}${rest ? ` ${under1000(rest)}` : ""}`;
      }
      const millions = Math.floor(n / 1000000);
      const rest = n % 1000000;
      return `${millions === 1 ? "UN MILLÓN" : `${apocope(integerWords(millions))} MILLONES`}${rest ? ` ${integerWords(rest)}` : ""}`;
    };
    const amountWords = (raw) => {
      const amount = Math.round(numeric(raw) * 100) / 100;
      const cents = Math.round((amount - Math.floor(amount)) * 100);
      return `${integerWords(Math.floor(amount))} PESOS DOMINICANOS CON ${String(cents).padStart(2, "0")}/100`;
    };
    const decimalWords = (raw) => {
      const [whole, decimals] = numeric(raw).toFixed(2).split(".");
      return `${integerWords(Number(whole))}${Number(decimals) ? ` PUNTO ${decimals.replace(/0+$/, "").split("").map(digit => integerWords(Number(digit))).join(" ")}` : ""}`;
    };
    const prettyDate = (raw) => {
      if (!raw) return "—";
      return new Intl.DateTimeFormat("es-DO", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${raw}T00:00:00Z`));
    };
    const dateWords = (raw) => {
      if (!raw) return "FECHA PENDIENTE";
      const [year, month, day] = raw.split("-").map(Number);
      const months = ["ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO", "JULIO", "AGOSTO", "SEPTIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"];
      return `${integerWords(day)} (${String(day).padStart(2, "0")}) DÍAS DEL MES DE ${months[month - 1]} DEL AÑO ${integerWords(year)} (${year})`;
    };
    const gendered = (text, female) => {
      const pairs = {
        "Dominicano(a)": ["Dominicano", "Dominicana"], "Haitiano(a)": ["Haitiano", "Haitiana"], "Venezolano(a)": ["Venezolano", "Venezolana"], "Colombiano(a)": ["Colombiano", "Colombiana"],
        "Soltero(a)": ["Soltero", "Soltera"], "Casado(a)": ["Casado", "Casada"], "Divorciado(a)": ["Divorciado", "Divorciada"], "Viudo(a)": ["Viudo", "Viuda"],
        "Empleado(a) privado(a)": ["Empleado privado", "Empleada privada"], "Empleado(a) público(a)": ["Empleado público", "Empleada pública"], "Empresario(a)": ["Empresario", "Empresaria"], "Pensionado(a)": ["Pensionado", "Pensionada"]
      };
      return pairs[text]?.[female ? 1 : 0] || text;
    };
    const frequencyMeta = () => ({
      monthly: { singular: "MENSUAL", plural: "MENSUALES", unit: "mes", add: (date, count) => date.setUTCMonth(date.getUTCMonth() + count) },
      biweekly: { singular: "QUINCENAL", plural: "QUINCENALES", unit: "quincena", add: (date, count) => date.setUTCDate(date.getUTCDate() + (15 * count)) },
      weekly: { singular: "SEMANAL", plural: "SEMANALES", unit: "semana", add: (date, count) => date.setUTCDate(date.getUTCDate() + (7 * count)) }
    })[value("frequency") || "monthly"];
    const creditOptions = () => ({principal:value("principal"),rate:value("rate"),installments:value("installments"),frequency:value("frequency"),mode:value("calculationMode"),firstDueDate:value("firstDueDate")});
    const calculate = () => {
      try { return VehicleCredit.calculate(creditOptions()); }
      catch { return {principal:numeric(value("principal")),rate:numeric(value("rate"))/100,installments:Math.max(0,Math.floor(numeric(value("installments")))),mode:value("calculationMode"),payment:0,interest:0,total:0,finalPayment:0,dueDate:"",rows:[]}; }
    };
    const modeLabel = (mode) => ({ absolute: "saldo absoluto", declining: "saldo insoluto con cuota fija", bullet: "interés periódico y capital al término" })[mode] || "saldo absoluto";

    function syncCreditor() {
      const key = value("creditorKey") || "jose";
      const profile = CREDITORS[key];
      creditorName.value = profile.name;
      creditorName.placeholder = "Nombre legal";
      creditorName.readOnly = true;
      creditorId.value = profile.id;
      creditorAddress.value = profile.address;
      updateReview();
    }

    function updateCalculation() {
      const result = calculate();
      form.querySelector('[data-calc="payment"]').textContent = result.mode === "bullet" ? `${money(result.payment)} interés` : money(result.payment);
      form.querySelector('[data-calc="interest"]').textContent = money(result.interest);
      form.querySelector('[data-calc="total"]').textContent = money(result.total);
      form.querySelector('[data-calc="due"]').textContent = prettyDate(result.dueDate);
      form.elements.finalDueDate.value = result.dueDate;
      form.querySelector('[data-calc="note"]').textContent = result.mode === "bullet"
        ? `Pago periódico de interés: ${money(result.payment)}. Pago final con capital: ${money(result.finalPayment)}.`
        : `Cálculo por ${modeLabel(result.mode)} · ${result.installments || 0} cuotas ${frequencyMeta().plural.toLowerCase()}.`;
      updateReview();
    }

    function updateReview() {
      const result = calculate();
      form.querySelector('[data-review="control"]').textContent = value("actNumber") && value("folioStart") && value("folioEnd") ? `Acto ${value("actNumber")} · folios ${value("folioStart")}–${value("folioEnd")}` : "Pendiente";
      form.querySelector('[data-review="creditor"]').textContent = value("creditorName") || "Pendiente";
      form.querySelector('[data-review="debtor"]').textContent = hasCodebtor() ? `${value("debtorName") || "Pendiente"} · ${value("codebtorName") || "Codeudor pendiente"}` : (value("debtorName") || "Pendiente");
      form.querySelector('[data-review="loan"]').textContent = result.principal && result.installments ? `${money(result.principal)} · ${result.installments} cuotas · ${modeLabel(result.mode)}` : "Pendiente";
      form.querySelector('[data-desk-summary="act"]').textContent = value("actNumber") ? `Acto ${value("actNumber")}` : "Sin número";
      form.querySelector('[data-desk-detail="folio"]').textContent = value("folioStart") ? `Desde folio ${value("folioStart")}` : "Folio pendiente";
      form.querySelector('[data-desk-summary="debtor"]').textContent = hasCodebtor() ? `${value("debtorName") || "Principal pendiente"} + ${value("codebtorName") || "Codeudor pendiente"}` : (value("debtorName") || "Sin identificar");
      form.querySelector('[data-desk-detail="identity"]').textContent = hasCodebtor() ? "Deudor principal + codeudor" : (value("debtorId") || "Cédula pendiente");
      form.querySelector('[data-desk-summary="principal"]').textContent = money(result.principal);
      form.querySelector('[data-desk-detail="term"]').textContent = result.installments ? `${result.installments} ${frequencyMeta().plural.toLowerCase()}` : "Sin plazo";
      form.querySelector('[data-desk-summary="payment"]').textContent = money(result.payment);
      form.querySelector('[data-desk-detail="frequency"]').textContent = frequencyMeta().singular;
      form.querySelector('[data-review="vehicle"]').textContent = hasVehicle() ? [value("vehicleBrand"),value("vehicleModel"),value("vehicleYear"),"Chasis " + (value("vehicleChassis") || "pendiente")].filter(Boolean).join(" · ") : "No aplica";
      stepButtons.forEach((button) => button.classList.toggle("is-complete", stageIsComplete(Number(button.dataset.notarialStep))));
    }

    function validate() {
      const labels = {
        actNumber: "número de acto", folioStart: "folio inicial", actDate: "fecha del acto", actCity: "municipio del acto", actProvince: "provincia del acto",
        creditorName: "nombre legal del acreedor", debtorName: "nombre del deudor", debtorId: "cédula del deudor", debtorNationality: "nacionalidad", debtorCivilStatus: "estado civil", debtorOccupation: "ocupación",
        debtorAddress: "dirección o calle", debtorHouseNumber: "número de casa", debtorSector: "sector", debtorCity: "ciudad", debtorProvince: "provincia", principal: "capital", rate: "tasa", installments: "cantidad de cuotas", disbursementDate: "fecha de desembolso", firstDueDate: "primera cuota", lateRate: "mora"
      };
      if (hasCodebtor()) Object.assign(labels, {
        codebtorName: "nombre del codeudor", codebtorId: "cédula del codeudor", codebtorNationality: "nacionalidad del codeudor", codebtorCivilStatus: "estado civil del codeudor", codebtorOccupation: "ocupación del codeudor", codebtorAddress: "dirección del codeudor", codebtorHouseNumber: "número de casa del codeudor", codebtorSector: "sector del codeudor", codebtorCity: "ciudad del codeudor", codebtorProvince: "provincia del codeudor"
      });
      if (hasVehicle()) {
        const vehicleProblem = FinanNotarialVehicle.validate(vehicleValues());
        if (vehicleProblem) return vehicleProblem;
      }
      const missing = Object.keys(labels).filter((name) => !value(name));
      if (missing.length) return { field: missing[0], message: `Completa ${missing.map((name) => labels[name]).join(", ")}.` };
      if (String(value("debtorId")).replace(/\D/g, "").length !== 11) return { field: "debtorId", message: "La cédula del deudor debe tener 11 dígitos." };
      if (hasCodebtor() && String(value("codebtorId")).replace(/\D/g, "").length !== 11) return { field: "codebtorId", message: "La cédula del codeudor debe tener 11 dígitos." };
      if (hasCodebtor() && value("debtorId") === value("codebtorId")) return { field: "codebtorId", message: "El codeudor debe ser una persona distinta del deudor principal." };
      if (!Number.isInteger(numeric(value("installments")))) return {field:"installments",message:"La cantidad de cuotas debe ser un número entero."};
      if (numeric(value("rate")) < 0 || numeric(value("lateRate")) < 0) return {field:"rate",message:"La tasa y la mora no pueden ser negativas."};
      if (workspace.dataset.embedded && !value("agreedPayment")) return {field:"agreedPayment",message:"Completa el monto de la cuota acordada."};
      const creditProblem=VehicleCredit.validate(creditOptions());
      if(creditProblem)return {...creditProblem,field:creditProblem.field==='mode'?'calculationMode':creditProblem.field==='installments'?'installments':creditProblem.field};
      if (value("agreedPayment")) {
        const payment = Number(value("agreedPayment"));
        if (!Number.isFinite(payment) || payment < 0 || (payment === 0 && value("calculationMode") !== "bullet") || Math.abs(payment - calculate().payment) > .02) return {field:"agreedPayment",message:`La cuota acordada debe coincidir con la tasa, el plazo y el método de cálculo. Cuota calculada: ${money(calculate().payment)}. Revisa las condiciones.`};
      }
      if (numeric(value("principal")) <= 0 || numeric(value("installments")) < 1) return { field: "principal", message: "El capital y la cantidad de cuotas deben ser mayores que cero." };
      if (value("debtorOccupation") === "Otra" && !value("debtorOccupationOther")) return { field: "debtorOccupationOther", message: "Escribe la ocupación del deudor." };
      if (hasCodebtor() && value("codebtorOccupation") === "Otra" && !value("codebtorOccupationOther")) return { field: "codebtorOccupationOther", message: "Escribe la ocupación del codeudor." };
      if (value("firstDueDate") < value("disbursementDate")) return { field: "firstDueDate", message: "La primera cuota no puede ser anterior al desembolso." };
      return null;
    }

    const printHeader = () => `<header class="notarial-print-header"><img src="escudo-notarial.png" alt=""><h1>${escape(NOTARY.displayName)}</h1><p>Notario Público del Municipio Concepción de La Vega, República Dominicana</p><b>Colegiatura No. ${escape(NOTARY.license)}</b></header>`;
    const controlLine = (folio) => FinanDocumentBlocks.formatNotarialControlLine({
      actNumber: value("actNumber"),
      actWords: integerWords(value("actNumber")),
      folioNumber: folio,
      folioWords: integerWords(folio)
    });

    function showPreviewPage(requestedPage, resetViewport = true) {
      const pages = [...previewPages.querySelectorAll(".notarial-print-page")];
      const total = Math.max(1, pages.length);
      currentPreviewPage = Math.min(Math.max(1, requestedPage), total);
      previewPages.dataset.currentPage = String(currentPreviewPage);
      pages.forEach((page, index) => { page.hidden = index + 1 !== currentPreviewPage; });
      previewPrevious.disabled = currentPreviewPage <= 1;
      previewNext.disabled = currentPreviewPage >= total;
      if (resetViewport) previewViewport.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }

    function refreshLivePreview() {
      const paginationValid = renderPrint();
      const pages = [...report.querySelectorAll(".notarial-print-page")].map((page, index) => {
        const clone = page.cloneNode(true);
        clone.classList.add("notarial-preview-sheet");
        clone.dataset.previewPage = String(index + 1);
        clone.removeAttribute("data-page-index");
        return clone;
      });
      previewPages.replaceChildren(...pages);
      const problem = validate();
      const ready = !problem && paginationValid;
      previewState.className = ready ? "is-ready" : "is-draft";
      previewState.innerHTML = ready
        ? '<i class="fa-solid fa-circle-check"></i> Listo para revisar'
        : '<i class="fa-solid fa-pen-ruler"></i> Borrador';
      previewAlert.classList.toggle("is-ready", ready);
      previewAlert.innerHTML = ready
        ? '<i class="fa-solid fa-circle-check"></i><span>Datos completos y paginación válida. Revisa el texto antes de imprimir.</span>'
        : `<i class="fa-solid fa-circle-info"></i><span>${escape(problem?.message || "La paginación necesita revisión.")}</span>`;
      status.className = ready ? "application-status is-success" : "application-status";
      status.textContent = ready
        ? "Documento completo y listo para revisar antes de imprimir."
        : (problem?.message || "La paginación necesita revisión antes de imprimir.");
      showPreviewPage(Math.min(currentPreviewPage, Math.max(1, pages.length)), false);
    }

    function queueLivePreview() {
      window.clearTimeout(previewTimer);
      const revision = ++previewRevision;
      previewTimer = window.setTimeout(async () => {
        await FinanNotarialFonts.waitForNotarialFont(document.fonts, value("printFont")).catch(() => {});
        if (revision === previewRevision) refreshLivePreview();
      }, 90);
    }

    function renderPrint() {
      const margins = Object.fromEntries(["Top", "Bottom", "Left", "Right"].map(side => [side.toLowerCase(), Math.min(25, Math.max(8, Number(value(`margin${side}`)) || 12.7))]));
      const geometry = FinanPageGeometry.letterPageGeometry(margins);
      let pageStyle = document.getElementById("notarialPageMargins");
      if (!pageStyle) { pageStyle = document.createElement("style"); pageStyle.id = "notarialPageMargins"; document.head.append(pageStyle); }
      pageStyle.textContent = `@media print { @page notarial-letter { size:letter portrait; margin:${margins.top}mm ${margins.right}mm ${margins.bottom}mm ${margins.left}mm; } }`;
      [report, previewPages].forEach((surface) => {
        surface.style.setProperty("--notarial-content-width", `${geometry.contentWidthIn}in`);
        surface.style.setProperty("--notarial-content-height", `${geometry.contentHeightIn}in`);
      });
      const result = calculate();
      if (value("agreedPayment") && value("calculationMode") !== "bullet") result.payment = Number(value("agreedPayment"));
      const fontClass = FinanNotarialFonts.selectNotarialFont(value("printFont")).className;
      const person = (prefix) => {
        const isWoman = value(`${prefix}Gender`) === "female";
        return {
          name: value(`${prefix}Name`), id: value(`${prefix}Id`), gender: isWoman ? "female" : "male",
          nationality: gendered(value(`${prefix}Nationality`), isWoman),
          civilStatus: gendered(value(`${prefix}CivilStatus`), isWoman),
          occupation: value(`${prefix}Occupation`) === "Otra" ? value(`${prefix}OccupationOther`) : gendered(value(`${prefix}Occupation`), isWoman),
          address: `${value(`${prefix}Address`)}, CASA NÚMERO ${value(`${prefix}HouseNumber`)}, SECTOR ${value(`${prefix}Sector`)}, CIUDAD DE ${value(`${prefix}City`)}, PROVINCIA ${value(`${prefix}Province`)}, REPÚBLICA DOMINICANA`
        };
      };
      const parties = FinanNotarialDebtors.composeDebtorParties({ principal: person("debtor"), codebtor: hasCodebtor() ? person("codebtor") : null });
      const debtorSignatures = parties.signatures.map(({ name, role }) => `<div class="${hasCodebtor() ? "" : "wide"}"><span></span><b>${escape(name)}</b><small>${escape(role)}</small></div>`).join("");
      const frequency = frequencyMeta();
      const termUnits = { mes: ["MES", "MESES"], quincena: ["QUINCENA", "QUINCENAS"], semana: ["SEMANA", "SEMANAS"] };
      const termUnit = termUnits[frequency.unit]?.[result.installments === 1 ? 0 : 1] || "PERÍODOS";
      const periodicRate = `${decimalWords(value("rate"))} POR CIENTO (${numeric(value("rate")).toFixed(2)}%) ${frequency.singular}`;
      const paymentText = result.mode === "bullet"
        ? `mediante <strong>${integerWords(result.installments)} (${String(result.installments).padStart(2, "0")}) PAGOS</strong> de intereses de <strong>${amountWords(result.payment)} (${money(result.payment)})</strong>, incluyendo en el último pago el capital, para una última cuota de <strong>${amountWords(result.finalPayment)} (${money(result.finalPayment)})</strong>`
        : `mediante <strong>${integerWords(result.installments)} (${String(result.installments).padStart(2, "0")}) CUOTAS</strong> ascendentes a <strong>${amountWords(result.payment)} (${money(result.payment)})</strong>, cuotas <strong>IGUALES, ${escape(frequency.plural).toLocaleUpperCase("es-DO")} Y CONSECUTIVAS</strong>`;
      const finalAdjustment = result.mode !== "bullet" && Math.abs(result.finalPayment-result.payment)>.005 ? `, salvo la última cuota, que será de <strong>${amountWords(result.finalPayment)} (${money(result.finalPayment)})</strong> por ajuste de centavos` : "";
      const basis = result.mode === "declining" ? "sobre saldo insoluto" : result.mode === "bullet" ? "sobre el capital pendiente hasta su vencimiento" : "sobre saldo absoluto";
      const latePenalty = `<strong class="notarial-no-break">${decimalWords(value("lateRate"))} (${numeric(value("lateRate")).toFixed(2)}%) POR CIENTO MENSUAL</strong>`;
      const vehicleClauses = hasVehicle() ? FinanNotarialVehicle.compose({vehicle:vehicleValues(),role:parties.role,plural:hasCodebtor()}) : null;
      const ordinals = vehicleClauses?.ordinal || {interest:"TERCERO",acceleration:"CUARTO",assets:"QUINTO",public:"SEXTO",domicile:"SÉPTIMO"};
      const fourthClause = `<strong data-notarial-article>${ordinals.acceleration}:</strong> ${parties.fourthClause} <strong>${escape(frequency.singular).toLocaleUpperCase("es-DO")}</strong>, ${parties.fourthConsequence} <strong>EL ACREEDOR</strong> para reclamar el total de la deuda;<span data-notarial-break> así como los accesorios de un ${latePenalty} sobre la suma vencida;</span>`;
      const legalHtml = `En la provincia de <strong>${escape(value("actProvince").toLocaleUpperCase("es-DO"))}</strong>, República Dominicana, a los <strong>${escape(dateWords(value("actDate")))}</strong>. Por ante mí, <strong>${escape(NOTARY.legalName)}</strong>, ${escape(NOTARY.role)}, inscrita en el Colegio Dominicano de Notarios bajo el No. <strong>${escape(NOTARY.license)}</strong>, portadora de la cédula de identidad y electoral marcada con el número <strong>${escape(NOTARY.id)}</strong>, con mi estudio abierto en el <strong>${escape(NOTARY.office).toLocaleUpperCase("es-DO")}</strong>, República Dominicana. En presencia de los señores <strong>${escape(WITNESSES[0].name)}</strong> y <strong>${escape(WITNESSES[1].name)}</strong>, dominicanos, mayores de edad, solteros, portadores de las cédulas de identidad y electorales marcadas con los números <strong>${escape(WITNESSES[0].id)}</strong> y <strong>${escape(WITNESSES[1].id)}</strong>, domiciliados y residentes en <strong>${escape(WITNESSES[0].address).toLocaleUpperCase("es-DO")}</strong> y <strong>${escape(WITNESSES[1].address).toLocaleUpperCase("es-DO")}</strong>, respectivamente, de esta ciudad de La Vega; testigos instrumentales libres de tachas exigidas por la ley. <strong>HAN COMPARECIDO LIBRE Y VOLUNTARIAMENTE:</strong> De una parte, el señor <strong>${escape(value("creditorName").toLocaleUpperCase("es-DO"))}</strong>, dominicano, mayor de edad, soltero, empresario, domiciliado en <strong>${escape(value("creditorAddress").toLocaleUpperCase("es-DO"))}</strong>, portador de la cédula de identidad y electoral número <strong>${escape(value("creditorId"))}</strong>, quien en lo adelante se denominará <strong>EL ACREEDOR</strong>; y de la otra parte, ${parties.appearance} <strong data-notarial-article>PRIMERO:</strong> ${parties.firstClause} <strong>${escape(amountWords(result.principal))} (${money(result.principal)})</strong>; <strong data-notarial-article>SEGUNDO:</strong> ${parties.secondClause}${vehicleClauses ? ` <strong data-notarial-article>TERCERO:</strong> ${vehicleClauses.guarantee}` : ""} <strong data-notarial-article>${ordinals.interest}:</strong> ${parties.thirdClause} <strong>${escape(periodicRate).toLocaleUpperCase("es-DO")}</strong>, <strong>${escape(basis).toLocaleUpperCase("es-DO")}</strong>, pagaderos ${paymentText}${finalAdjustment}, en un término de <strong>${integerWords(result.installments)} (${String(result.installments).padStart(2, "0")}) ${termUnit}</strong>, sin necesidad de puesta en mora o advertencia ulterior en tal sentido; ${fourthClause} <strong data-notarial-article>${ordinals.assets}:</strong> ${parties.fifthClause} <strong data-notarial-article>${ordinals.public}:</strong> Que las partes han decidido dar fe pública a su otorgamiento, conforme a las disposiciones legales que resulten aplicables, sin que este sistema garantice su aceptación judicial;${vehicleClauses ? ` <strong data-notarial-article>OCTAVO:</strong> ${vehicleClauses.execution}` : ""} <strong data-notarial-article>${ordinals.domicile}:</strong> Que las partes hacen formal elección de domicilio y residencia en las direcciones anteriormente señaladas. Las declaraciones contenidas en el presente acto fueron realizadas de manera personal, libre y voluntaria por los comparecientes ante mí, quienes han firmado junto a mí el presente acto una vez que hemos leído en alta voz su contenido y comprobado que constituye la fiel transcripción de la declaración de voluntad hecha por ellos. Por todo lo cual rubricamos el presente acto en cada una de sus fojas, y yo certifico y doy fe.<span class="notarial-closing-rule" aria-hidden="true"></span>`;
      const signaturesHtml = `<section class="notarial-signatures">${debtorSignatures}<div><span></span><b>${escape(WITNESSES[0].name)}</b><small>Testigo instrumental</small></div><div><span></span><b>${escape(WITNESSES[1].name)}</b><small>Testigo instrumental</small></div><div class="wide"><span></span><b>${escape(value("creditorName")).toUpperCase()}</b><small>ACREEDOR</small></div><div class="wide notary"><span></span><b>${escape(NOTARY.legalName)}</b><small>Abogada Notaria · Matrícula No. ${escape(NOTARY.license)}</small></div></section>`;
      const source = document.createElement("p");
      source.innerHTML = legalHtml;
      source.querySelector(".notarial-closing-rule")?.remove();
      const normalize = (text) => String(text || "").replace(/\s+/g, " ").trim();
      const integrityText = (text) => normalize(text).replace(/-+$/, "").trim();
      const sourceText = integrityText(source.textContent);
      const segments = [];
      let segment = document.createElement("span");
      segment.className = "notarial-flow-unit";
      [...source.childNodes].forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE && node.matches("strong[data-notarial-article]") && segment.childNodes.length) {
          segments.push(segment);
          segment = document.createElement("span");
          segment.className = "notarial-flow-unit";
        }
        segment.append(node.cloneNode(true));
      });
      if (segment.childNodes.length) segments.push(segment);
      const blocks = FinanDocumentBlocks.composeNotarialBlocks(segments.map((node) => ({
        article: node.querySelector("[data-notarial-article]")?.textContent || null,
        text: node.textContent,
        node
      })));

      const folioStart = numeric(value("folioStart"));
      const continuation = () => {
        const node = document.createElement("p");
        node.className = "notarial-continued";
        node.setAttribute("aria-hidden", "true");
        return node;
      };
      const createPage = (index, withContinuation = true) => {
        const page = document.createElement("article");
        page.className = `notarial-print-page ${index === 0 ? "notarial-print-page--first" : "notarial-print-page--continuation"} ${fontClass} ${hasVehicle() ? "notarial-print-page--vehicle" : ""}`;
        page.dataset.pageIndex = String(index);
        page.innerHTML = `${index === 0 ? `${printHeader()}<h2>PAGARÉ NOTARIAL</h2>` : ""}${controlLine(String(folioStart + index))}<div class="notarial-legal-copy"><p></p></div>`;
        if (withContinuation) page.querySelector(".notarial-legal-copy").append(continuation());
        report.append(page);
        return page;
      };
      const contentOf = (page) => page.querySelector(".notarial-legal-copy > p:first-child");
      const fits = (page) => {
        const lastSignature = page.querySelector(".notarial-signatures")?.lastElementChild;
        return page.scrollHeight <= page.clientHeight + 1 && (!lastSignature || lastSignature.getBoundingClientRect().bottom <= page.getBoundingClientRect().bottom - geometry.signatureSafetyPx);
      };
      const atomicNodes = (unit) => {
        const atoms = [];
        const add = (node, wrapper = null) => {
          if (node.nodeType === Node.TEXT_NODE) {
            String(node.textContent).split(/(\s+)/).filter(Boolean).forEach((part) => {
              const text = document.createTextNode(part);
              if (!wrapper) atoms.push(text);
              else { const clone = wrapper.cloneNode(false); clone.append(text); atoms.push(clone); }
            });
            return;
          }
          if (node.nodeType !== Node.ELEMENT_NODE) return;
          if (node.matches("strong, .notarial-no-break")) { atoms.push(node.cloneNode(true)); return; }
          [...node.childNodes].forEach((child) => add(child, node));
        };
        if (unit.nodeType === Node.TEXT_NODE) add(unit);
        else [...unit.childNodes].forEach((node) => add(node));
        return atoms;
      };
      const partialAtom = (atom, text) => {
        if (atom.nodeType === Node.TEXT_NODE) return document.createTextNode(text);
        const clone = atom.cloneNode(false);
        clone.textContent = text;
        return clone;
      };
      const tryPageBreakHyphen = (atom, fragment, currentPage) => {
        if (atom.nodeType !== Node.TEXT_NODE && (atom.nodeType !== Node.ELEMENT_NODE || atom.childNodes.length !== 1 || atom.firstChild.nodeType !== Node.TEXT_NODE)) return null;
        if (atom.nodeType === Node.ELEMENT_NODE && atom.matches("strong, .notarial-no-break")) return null;
        const before = [...fragment.getClientRects()].at(-1);
        if (!before || !fragment.textContent.trim()) return null;
        let accepted = null;
        const split = FinanPaginationEngine.chooseWordBreak(atom.textContent, (head) => {
          const piece = partialAtom(atom, head);
          const mark = document.createElement("span");
          mark.className = "notarial-page-break-hyphen";
          mark.setAttribute("aria-hidden", "true");
          mark.textContent = "-";
          fragment.append(piece, mark);
          const usable = fits(currentPage) && Math.abs(mark.getBoundingClientRect().top - before.top) < 3;
          if (usable) { accepted = { piece, mark }; return true; }
          piece.remove();
          mark.remove();
          return false;
        });
        return split && accepted ? { tail: partialAtom(atom, split.tail) } : null;
      };
      const appendFragmented = (unit, page) => {
        let fragment = document.createElement("span");
        fragment.className = "notarial-flow-fragment";
        contentOf(page).append(fragment);
        atomicNodes(unit).forEach((atom) => {
          fragment.append(atom);
          if (fits(page)) return;
          atom.remove();
          const children = [...fragment.childNodes];
          const lastMeaningful = [...children].reverse().find((child) => child.textContent.trim());
          const orphan = lastMeaningful?.nodeType === Node.ELEMENT_NODE && lastMeaningful.matches("strong[data-notarial-article]");
          const hyphenated = orphan ? null : tryPageBreakHyphen(atom, fragment, page);
          const carry = orphan ? children.slice(children.indexOf(lastMeaningful)) : [];
          carry.forEach((child) => child.remove());
          if (!fragment.childNodes.length) fragment.remove();
          page = createPage(report.querySelectorAll(".notarial-print-page").length);
          fragment = document.createElement("span");
          fragment.className = "notarial-flow-fragment";
          contentOf(page).append(fragment);
          fragment.append(...carry, hyphenated?.tail || atom);
        });
        return page;
      };

      report.replaceChildren();
      report.classList.add("is-measuring");
      let page = createPage(0);
      blocks.forEach(({ node: unit }) => {
        const candidate = unit.cloneNode(true);
        contentOf(page).append(candidate);
        if (fits(page)) return;
        candidate.remove();
        const hasContent = contentOf(page).childNodes.length > 0;
        if (hasContent) {
          const continuationLine = page.querySelector(".notarial-continued");
          const remainingHeight = page.getBoundingClientRect().bottom - continuationLine.getBoundingClientRect().bottom;
          const lineHeight = Number.parseFloat(getComputedStyle(contentOf(page)).lineHeight);
          if (FinanPaginationEngine.shouldContinueBlockOnPage({ remainingHeight, lineHeight })) {
            page = appendFragmented(unit, page);
            return;
          }
          const next = createPage(report.querySelectorAll(".notarial-print-page").length);
          contentOf(next).append(candidate);
          if (fits(next)) { page = next; return; }
          candidate.remove();
          page = appendFragmented(unit, next);
          return;
        }
        page = appendFragmented(unit, page);
      });

      let pages = [...report.querySelectorAll(".notarial-print-page")];
      let lastPage = pages.at(-1);
      lastPage.querySelector(".notarial-continued")?.remove();
      const signatureTemplate = document.createElement("template");
      signatureTemplate.innerHTML = signaturesHtml;
      let signatures = signatureTemplate.content.firstElementChild.cloneNode(true);
      lastPage.append(signatures);
      if (!fits(lastPage)) {
        lastPage.dataset.signatureCarry = "true";
        signatures.remove();
        lastPage.querySelector(".notarial-legal-copy").append(continuation());
        const signaturePage = createPage(pages.length, false);
        signatures = signatureTemplate.content.firstElementChild.cloneNode(true);
        signaturePage.append(signatures);
        const previousContent = contentOf(lastPage);
        const signatureContent = contentOf(signaturePage);
        const lineHeight = Number.parseFloat(getComputedStyle(signatureContent).lineHeight);
        for (let moves = 0; moves < 10000 && previousContent.lastChild; moves += 1) {
          let node = previousContent.lastChild;
          if (node.nodeType === Node.ELEMENT_NODE && node.childNodes.length > 1) {
            const atoms = atomicNodes(node);
            if (atoms.length > 1) {
              node.replaceWith(...atoms);
              node = previousContent.lastChild;
            }
          }
          signatureContent.prepend(node);
          if (!fits(signaturePage) || !previousContent.textContent.trim()) {
            previousContent.append(node);
            break;
          }
          const stop = FinanPaginationEngine.shouldStopTailTransfer({
            movedHeight: signatureContent.getBoundingClientRect().height,
            lineHeight,
            previousHasText: Boolean(previousContent.textContent.trim()),
            previousEndsOrdinal: /(?:PRIMERO|SEGUNDO|TERCERO|CUARTO|QUINTO|SEXTO|SÉPTIMO|OCTAVO|NOVENO):\s*$/.test(previousContent.textContent.trim()),
            finalFits: fits(signaturePage)
          });
          if (stop) break;
        }
        lastPage = signaturePage;
      }

      pages = [...report.querySelectorAll(".notarial-print-page")];
      pages.forEach((item, index) => {
        item.dataset.pageNumber = String(index + 1);
        const line = item.querySelector(".notarial-control-line");
        if (line) line.outerHTML = controlLine(String(folioStart + index));
      });
      form.elements.folioEnd.value = value("folioStart") ? String(folioStart + pages.length - 1) : "";
      const closingMode = FinanPaginationEngine.pageClosingMode({ pageIndex: pages.length - 1, totalPages: pages.length, legalText: contentOf(pages.at(-1)).textContent });
      pages.forEach((item, index) => {
        item.classList.toggle("notarial-print-page--flows-on", index < pages.length - 1);
        if (index < pages.length - 1 || closingMode === "final-fill") FinanLineFinisher.fillTrailingLine(contentOf(item));
        item.querySelector(".notarial-continued")?.setAttribute("data-follows-page", String(index + 2));
      });
      const legalTextOf = (item) => {
        const clone = contentOf(item).cloneNode(true);
        clone.querySelectorAll(".notarial-line-fill, .notarial-page-break-hyphen").forEach((fill) => fill.remove());
        return clone.textContent;
      };
      const fillSameLine = (item) => {
        const filler = contentOf(item).querySelector(".notarial-line-fill");
        if (!filler) return true;
        const previous = filler.previousSibling;
        if (!previous || previous.nodeType !== Node.TEXT_NODE || !previous.textContent.length) return false;
        const range = document.createRange();
        range.setStart(previous, previous.textContent.length - 1);
        range.setEnd(previous, previous.textContent.length);
        const lineTop = range.getBoundingClientRect().top;
        return [...filler.getClientRects()].every((box) => Math.abs(box.top - lineTop) < 3);
      };
      const renderedText = integrityText(pages.map(legalTextOf).join(""));
      const diagnostics = FinanDocumentLayout.validateDocumentLayout({
        sourceText,
        pages: pages.map((item, index) => {
          const group = item.querySelector(".notarial-signatures");
          const legalText = legalTextOf(item);
          const signatureRows = group ? [...group.children].map((signer) => signer.getBoundingClientRect()).reduce((rows, box) => {
            if (rows.length && Math.abs(rows.at(-1).top - box.top) < 3) rows.at(-1).bottom = Math.max(rows.at(-1).bottom, box.bottom);
            else rows.push({ top: box.top, bottom: box.bottom });
            return rows;
          }, []) : [];
          return {
            legalText,
            contentBottom: contentOf(item).getBoundingClientRect().bottom,
            pageBottom: item.getBoundingClientRect().bottom,
            hasContinuation: Boolean(item.querySelector(".notarial-continued")),
            continuationBottom: item.querySelector(".notarial-continued")?.getBoundingClientRect().bottom ?? null,
            continuationLastLineStretched: index < pages.length - 1 && getComputedStyle(contentOf(item)).textAlignLast === "justify",
            fillCount: item.querySelectorAll(".notarial-line-fill").length,
            continuationFillSameLine: index < pages.length - 1 && fillSameLine(item),
            signatureCarry: item.dataset.signatureCarry === "true",
            signatureBottom: group?.lastElementChild?.getBoundingClientRect().bottom ?? null,
            signatureFirstTop: group?.firstElementChild?.getBoundingClientRect().top ?? null,
            signatureRowGaps: signatureRows.slice(1).map((row, index) => row.top - signatureRows[index].bottom),
            signatureCount: group ? 1 : 0,
            orphanHeading: /(?:PRIMERO|SEGUNDO|TERCERO|CUARTO|QUINTO|SEXTO|SÉPTIMO|OCTAVO|NOVENO):\s*$/.test(legalText.trim()),
            closingFillSameLine: fillSameLine(item),
            pageNumber: Number(item.dataset.pageNumber),
            totalPages: pages.length
          };
        })
      });
      const valid = pages.length >= 1 && closingMode === "final-fill" && renderedText === sourceText && pages.every(fits) && diagnostics.length === 0 && report.querySelectorAll(".notarial-continued").length === pages.length - 1;
      const firstBox = pages[0]?.getBoundingClientRect();
      const firstEnd = pages[0]?.querySelector(".notarial-continued")?.getBoundingClientRect() || contentOf(pages[0])?.getBoundingClientRect();
      report.dataset.firstPageFreeSpace = firstBox && firstEnd ? String(Math.max(0, Math.round(firstBox.bottom - firstEnd.bottom))) : "-1";
      report.dataset.pageCount = String(pages.length);
      report.dataset.textIntegrity = renderedText === sourceText ? "valid" : "invalid";
      report.dataset.layoutDiagnostics = diagnostics.map(({ code }) => code).join(",");
      report.dataset.paginationState = valid ? "valid" : "overflow";
      report.classList.remove("is-measuring");
      return valid;
    }

    function reset() {
      form.reset();
      form.elements.actDate.value = today();
      form.elements.disbursementDate.value = today();
      const firstDue = new Date(`${today()}T00:00:00Z`); firstDue.setUTCMonth(firstDue.getUTCMonth() + 1);
      form.elements.firstDueDate.value = firstDue.toISOString().slice(0, 10);
      form.elements.actCity.value = "La Vega";
      form.elements.actProvince.value = "La Vega";
      form.elements.debtorCity.value = "La Vega";
      form.elements.debtorProvince.value = "La Vega";
      form.elements.codebtorCity.value = "La Vega";
      form.elements.codebtorProvince.value = "La Vega";
      selectVariant("single");
      syncCreditor(); updateCalculation();
      status.className = "application-status";
      status.textContent = "Completa las cuatro secciones para preparar el pagaré.";
      currentPreviewPage = 1;
      setFormStep(1);
      queueLivePreview();
    }

    form.elements.creditorKey.forEach((radio) => radio.addEventListener("change", syncCreditor));
    form.elements.debtorId.addEventListener("input", (event) => { event.target.value = cedula(event.target.value); });
    form.elements.codebtorId.addEventListener("input", (event) => { event.target.value = cedula(event.target.value); });
    form.querySelectorAll("[data-notarial-variant]:not(:disabled)").forEach((item) => item.addEventListener("click", () => selectVariant(item.dataset.notarialVariant)));
    const uppercaseFields = new Set([...FinanNotarialVehicle.fields.filter(name => name !== "vehicleYear"),"debtorName", "debtorAddress", "debtorHouseNumber", "debtorSector", "debtorCity", "debtorOccupationOther", "codebtorName", "codebtorAddress", "codebtorHouseNumber", "codebtorSector", "codebtorCity", "codebtorOccupationOther"]);
    form.addEventListener("input", (event) => {
      if (uppercaseFields.has(event.target.name)) event.target.value = event.target.value.toLocaleUpperCase("es-DO");
      updateCalculation(); updateReview();
      queueLivePreview();
    });
    form.addEventListener("change", () => { updateCalculation(); updateReview(); queueLivePreview(); });
    form.addEventListener("submit", (event) => event.preventDefault());
    previewPrevious.addEventListener("click", () => showPreviewPage(currentPreviewPage - 1));
    previewNext.addEventListener("click", () => showPreviewPage(currentPreviewPage + 1));
    stepButtons.forEach((button) => button.addEventListener("click", () => setFormStep(button.dataset.notarialStep, true)));
    backButton.addEventListener("click", () => setFormStep(currentFormStep - 1, true));
    nextButton.addEventListener("click", () => setFormStep(currentFormStep + 1, true));
    form.querySelector("[data-notarial-clear]").addEventListener("click", reset);
    let printDialog;
    let printDialogRevision = 0;
    function openNotarialPrintDialog() {
      if (!printDialog) {
        printDialog = document.createElement("dialog");
        printDialog.id = "notarialPrintDialog";
        printDialog.setAttribute("aria-label", "Configurar y revisar impresión del pagaré");
        printDialog.innerHTML = `<header><h2>Impresión · revisar antes de imprimir</h2><button type="button" data-np="close">Cerrar</button></header>
          <p>Papel Carta · Vertical · Misma composición en vista previa e impresión.</p>
          <form class="application-fields four-columns"></form>
          <div class="notarial-modal-actions"><button type="button" data-np="apply">Aplicar y revisar</button><button type="button" data-np="print">Imprimir / guardar PDF</button></div>
          <p role="status" data-np-status></p><div class="notarial-modal-preview"></div>`;
        document.body.append(printDialog);
        const settings = printDialog.querySelector("form");
        for (const name of ["marginTop", "marginRight", "marginBottom", "marginLeft", "printFont"]) {
          const original = form.elements[name];
          const label = original.closest("label").cloneNode(true);
          label.querySelector("input,select").value = original.value;
          settings.append(label);
        }
        settings.addEventListener("submit", e => e.preventDefault());
        settings.addEventListener("input", () => {
          printDialogRevision++;
          printDialog.dataset.ready = "false";
          printDialog.querySelector('[data-np="print"]').disabled = true;
          printDialog.querySelector('[data-np-status]').textContent = "Pulsa Aplicar y revisar para actualizar las páginas.";
        });
        printDialog.addEventListener("click", async e => {
          const action = e.target.closest("[data-np]")?.dataset.np;
          if (action === "close") printDialog.close();
          if (action === "apply") {
            if (!settings.reportValidity()) return;
            const revision = ++printDialogRevision;
            for (const input of settings.elements) if (input.name) form.elements[input.name].value = input.value;
            printDialog.dataset.ready = "false";
            printDialog.querySelector('[data-np="print"]').disabled = true;
            await FinanNotarialFonts.waitForNotarialFont(document.fonts, value("printFont")).catch(() => {});
            if (revision !== printDialogRevision) return;
            updateNotarialPrintDialog();
            refreshLivePreview();
          }
          if (action === "print" && printDialog.dataset.ready === "true") window.print();
        });
      }
      for (const input of printDialog.querySelector("form").elements) if (input.name) input.value = form.elements[input.name].value;
      if (!printDialog.open) printDialog.showModal();
      updateNotarialPrintDialog();
    }
    function updateNotarialPrintDialog() {
      const valid = renderPrint();
      const clone = report.cloneNode(true);
      clone.removeAttribute("id");
      clone.classList.add("is-measuring", "notarial-modal-report");
      printDialog.querySelector(".notarial-modal-preview").replaceChildren(clone);
      printDialog.dataset.ready = String(valid);
      printDialog.wordSourceRevision = valid && document.querySelector('#vehicleDocumentsWorkspace')?.hidden === false ? window.VehicleDocuments?.exportContext().revision : null;
      printDialog.querySelector('[data-np="print"]').disabled = !valid;
      printDialog.querySelector('[data-np-status]').textContent = valid ? `${report.dataset.pageCount} páginas Carta · Texto íntegro y firmas verificadas.` : "La composición necesita revisión. Ajusta los márgenes antes de imprimir.";
    }
    form.querySelector("[data-notarial-print]").addEventListener("click", async () => {
      const problem = validate();
      for (const side of ["Top", "Bottom", "Left", "Right"]) {
        const field = form.elements[`margin${side}`];
        if (!field.checkValidity() || !field.value) { setFormStep(4); field.reportValidity(); return; }
      }
      if (problem) {
        status.className = "application-status is-error";
        status.textContent = problem.message;
        const target = form.elements[problem.field];
        const panel = target?.closest?.("[data-notarial-panel]");
        if (panel) setFormStep(panel.dataset.notarialPanel);
        target?.focus();
        return;
      }
      await FinanNotarialFonts.waitForNotarialFont(document.fonts, value("printFont")).catch(() => {});
      if (!renderPrint()) {
        status.className = "application-status is-error";
        status.textContent = "No fue posible paginar el documento sin riesgo de cortar información. Revisa los datos antes de imprimir.";
        return;
      }
      document.querySelectorAll(".document-print-report").forEach((item) => item.classList.remove("is-current"));
      report.classList.add("is-current");
      document.body.dataset.printTarget = "document-notarial-promissory";
      status.className = "application-status is-success";
      const pageCount = Number(report.dataset.pageCount || 1);
      status.textContent = `Pagaré preparado en ${pageCount} ${pageCount === 1 ? "página" : "páginas"} Carta, con texto íntegro y folios consecutivos. Revisa la vista previa antes de imprimir.`;
      openNotarialPrintDialog();
    });
    document.addEventListener("keydown", event => {
      const panel = document.getElementById("documentWorkspace-notarial-promissory");
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "p" && panel && !panel.hidden) {
        event.preventDefault(); event.stopImmediatePropagation();
        if (printDialog?.open) { if (printDialog.dataset.ready === "true") window.print(); }
        else form.querySelector("[data-notarial-print]").click();
      }
    }, true);
    window.NotarialPromissory = {
      snapshot() { return {...Object.fromEntries(new FormData(form)), ...Object.fromEntries([...form.elements].filter(field=>field.name?.startsWith("codebtor")).map(field=>[field.name,field.value])), variant:notarialVariant}; },
      mount(host, snapshot = {}, shared = {}) {
        reset();
        for (const [name, val] of Object.entries({...snapshot, ...shared})) {
          const field = form.elements[name];
          if (!field || name === "variant") continue;
          if (field instanceof RadioNodeList) field.value = val;
          else if (field.type !== "checkbox") field.value = val;
        }
        selectVariant(snapshot.variant === "vehicle-double" ? "vehicle-double" : "vehicle-single");
        for (const name of ["debtorName","debtorId","debtorAddress",...FinanNotarialVehicle.fields]) if (form.elements[name]?.tagName === "INPUT") form.elements[name].readOnly = true;
        host.append(workspace); workspace.hidden = false; workspace.dataset.embedded = "vehicle";
        updateCalculation(); setFormStep(1); queueLivePreview();
      },
      detach() { if (workspace.dataset.embedded) { for(const name of ["debtorName","debtorId","debtorAddress",...FinanNotarialVehicle.fields]) if(form.elements[name]) form.elements[name].readOnly=false; shell.append(workspace); workspace.hidden = true; delete workspace.dataset.embedded; } },
      reset,
      validate
    };
    button.addEventListener("click", () => window.selectCotizadorWorkspace?.("notarial-promissory"));
    reset();
    document.fonts?.ready?.then(queueLivePreview);
    const crest = new Image();
    crest.addEventListener("load", queueLivePreview, { once: true });
    crest.src = "escudo-notarial.png";
  };
})();

(() => {
  const fit = () => {
    document.querySelectorAll('[data-preview-viewport]').forEach((viewport) => {
      const pages = viewport.querySelector('[data-preview-pages]');
      const sheet = pages?.querySelector('.notarial-print-page');
      if (!sheet || !viewport.clientWidth) return;
      const style = getComputedStyle(viewport);
      const available = viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 2;
      const width = sheet.getBoundingClientRect().width / (Number(getComputedStyle(sheet).zoom) || 1);
      const scale = Math.min(1, available / width);
      pages.style.setProperty('width', available + 'px', 'important');
      pages.querySelectorAll('.notarial-print-page').forEach((page) => { page.style.zoom = String(scale); });
    });
  };
  const observer = new ResizeObserver(fit);
  const observed = new WeakSet();
  const connect = () => {
    document.querySelectorAll('[data-preview-viewport]').forEach((viewport) => {
      if (!observed.has(viewport)) { observed.add(viewport); observer.observe(viewport); }
    });
    fit();
  };
  new MutationObserver(connect).observe(document.body, { childList: true, subtree: true });
  connect();
  window.addEventListener('resize', fit);
  requestAnimationFrame(fit);
})();
