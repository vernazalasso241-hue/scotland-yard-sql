// ─────────────────────────────────────────────
// ACADEMIA EXCEL: EL ARCHIVO CONTABLE DE MORIARTY
// ─────────────────────────────────────────────
const EXCEL_LEVELS = [
  {
    id: 'e1', 
    title: 'Nivel 1: El Bono de Peligro',
    briefing: 'Has confiscado un libro de contabilidad de la red de Moriarty. En él, se registran los pagos a sus sicarios. Los sistemas antiguos exportaron el ID como texto ("EMP-104") y el sueldo como número. Necesitamos calcular cuánto dinero están moviendo y limpiar los IDs para rastrearlos.',
    task: 'Misión de Auditoría:<br>1. En <strong>D2</strong>, calcula el "Bono de Peligro" (10% del Salario Base en C2).<br>2. En <strong>E2</strong>, calcula el Total a Pagar (suma C2 y D2).<br>3. En <strong>F2</strong>, extrae el ID numérico (los 3 últimos caracteres de A2) para el archivo policial.',
    initialData: { 
      'A1': 'ID Sicario', 'B1': 'Alias', 'C1': 'Salario Base', 'D1': 'Bono Peligro', 'E1': 'Pago Total', 'F1': 'ID Numérico',
      'A2': 'EMP-104', 'B2': 'El Cuervo', 'C2': '2000', 'D2': '', 'E2': '', 'F2': ''
    },
    solutionCells: { 'D2': '200', 'E2': '2200', 'F2': '104' },
    hint: '💡 <strong>Pista de Watson:</strong><br>1. Bono: multiplica <code>=C2*0.10</code>.<br>2. Total: suma <code>=C2+D2</code>.<br>3. ID: usa la función de texto <code>=RIGHT(A2, 3)</code> o <code>=DERECHA(A2, 3)</code> para cortar el "EMP-".'
  },
  {
    id: 'e2', 
    title: 'Nivel 2: Limpieza de Informantes',
    briefing: 'Hemos interceptado una lista de informantes, pero los registros están muy sucios. Tienen espacios extra invisibles y los nombres están pegados a su distrito (ej. "Juan-Ventas"). Un buen detective de datos no borra a mano, usa funciones de limpieza.',
    task: 'Misión de Limpieza:<br>1. En <strong>C2:C4</strong>, quita los espacios en blanco de los nombres en A2:A4.<br>2. En <strong>E2</strong>, extrae solo el distrito de B2 (la palabra después del guion).',
    initialData: { 
      'A1': 'Nombres Sucios', 'C1': 'Nombres Limpios', 'B1': 'Registro', 'E1': 'Distrito',
      'A2': '   Juan Pérez   ', 'C2': '', 'B2': 'Juan-Ventas', 'E2': '',
      'A3': '  Ana Gómez  ', 'C3': '', 'B3': 'Ana-IT', 'E3': '',
      'A4': 'Luis Ruiz', 'C4': '', 'B4': 'Luis-Ventas', 'E4': ''
    },
    solutionCells: { 'C2': 'Juan Pérez', 'C3': 'Ana Gómez', 'C4': 'Luis Ruiz', 'E2': 'Ventas' },
    hint: '💡 <strong>Pista de Watson:</strong><br>1. Usa <code>=TRIM(A2)</code> para quitar los espacios.<br>2. Para el distrito, usa <code>=RIGHT(B2, LEN(B2)-FIND("-",B2))</code>.'
  },
  {
    id: 'e3', 
    title: 'Nivel 3: El Flujo de Sobornos (KPIs)',
    briefing: 'El juez necesita un "Resumen Ejecutivo" (KPIs) de los sobornos que la red pagó este mes. No podemos sumar celda por celda. Usa las funciones de agregación para consolidar la información en segundos.',
    task: 'Misión Estadística:<br>1. En <strong>B6</strong>, calcula el <strong>Total</strong> de los sobornos.<br>2. En <strong>B7</strong>, el <strong>Promedio</strong>.<br>3. En <strong>B8</strong>, el soborno <strong>Máximo</strong>.<br>4. En <strong>B9</strong>, la <strong>Cantidad</strong> de sobornos.',
    initialData: { 
      'A1': 'Destinatario', 'B1': 'Soborno', 'A2': 'Juez L.', 'B2': '3000', 'A3': 'Concejal M.', 'B3': '4500', 'A4': 'Inspector O.', 'B4': '2500', 'A5': 'Periodista A.', 'B5': '2000', 
      'A6': 'TOTAL:', 'B6': '', 'A7': 'PROMEDIO:', 'B7': '', 'A8': 'MÁXIMO:', 'B8': '', 'A9': 'CANTIDAD:', 'B9': ''
    },
    solutionCells: { 'B6': '12000', 'B7': '3000', 'B8': '4500', 'B9': '4' },
    hint: '💡 <strong>Pista de Watson:</strong><br>Usa <code>=SUM(B2:B5)</code>, <code>=AVERAGE(B2:B5)</code>, <code>=MAX(B2:B5)</code> y <code>=COUNT(B2:B5)</code>.'
  },
  {
    id: 'e4', 
    title: 'Nivel 4: Clasificación de Amenazas (SI)',
    briefing: 'El juez quiere automatizar la clasificación de los sospechosos. Necesitamos que Excel evalúe dos condiciones al mismo tiempo: el tamaño del soborno y el nivel de peligrosidad (Riesgo).',
    task: 'Misión de Automatización:<br>1. En <strong>C2</strong>, si el soborno (B2) es mayor a 3000 <strong>Y</strong> el riesgo (D2) es "Alto", escribe "Sospechoso".<br>2. En <strong>C3</strong>, si el soborno (B3) es menor a 3000 <strong>O</strong> el riesgo (D3) es "Bajo", escribe "Inocente".',
    initialData: { 
      'A1': 'Sospechoso', 'B1': 'Soborno', 'C1': 'Clasificación', 'D1': 'Riesgo',
      'A2': 'Marcus', 'B2': '3500', 'C2': '', 'D2': 'Alto', 'A3': 'Rafael', 'B3': '2500', 'C3': '', 'D3': 'Bajo'
    },
    solutionCells: { 'C2': 'Sospechoso', 'C3': 'Inocente' },
    hint: '💡 <strong>Pista de Watson:</strong><br>1. C2: <code>=IF(AND(B2>3000, D2="Alto"), "Sospechoso", "Revisar")</code>.<br>2. C3: <code>=IF(OR(B3<3000, D3="Bajo"), "Inocente", "Revisar")</code>.'
  },
  {
    id: 'e5', 
    title: 'Nivel 5: La Ruta del Dinero (Búsquedas)',
    briefing: 'Has incautado dos archivos separados: uno con los alias de los criminales y otro con los montos de sus cuentas bancarias. Un buen detective no adivina; cruza los datos con una función de búsqueda.',
    task: 'Misión de Cruzamiento:<br>1. En <strong>E2</strong>, busca el saldo de "Rafael" usando VLOOKUP.<br>2. En <strong>E3</strong>, busca el saldo de "Oswald" usando INDEX + MATCH.',
    initialData: { 
      'A1': 'Alias', 'B1': 'Saldo Banco', 'D1': 'Objetivo', 'E1': 'Saldo Encontrado',
      'A2': 'Marcus', 'B2': '3000', 'D2': 'Rafael', 'E2': '', 
      'A3': 'Rafael', 'B3': '4500', 'D3': 'Oswald', 'E3': '',
      'A4': 'Oswald', 'B4': '2500'
    },
    solutionCells: { 'E2': '4500', 'E3': '2500' },
    hint: '💡 <strong>Pista de Watson:</strong><br>E2: <code>=VLOOKUP(D2, A2:B4, 2, FALSE)</code>.<br>E3: <code>=INDEX(B2:B4, MATCH(D3, A2:A4, 0))</code>.'
  }
];