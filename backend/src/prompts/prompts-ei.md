# Herramientas utilizadas

    * Entorno de desarrollo: Visual Studio Code
    * Asistente de IA: Plugin de Claude integrado en el editor

# Prompts

# 1 Prompt

Actúa como un desarrollador backend senior experto en TypeScript, Jest y TDD.

Quiero que trabajes directamente sobre los archivos de mi proyecto utilizando el contexto disponible en el entorno (plugin/editor), sin pedirme que pegue el código manualmente.

## Instrucciones clave

* Accede y analiza directamente los siguientes archivos del proyecto:

  * @backend/src/application/services/candidateService.ts  
  * @backend/src/application/services/fileUploadService.ts  (si es relevante)

* Si existen modelos relacionados (Candidate, Education, WorkExperience, Resume) o validadores, búscalos y utilízalos como contexto
* NO me pidas que pegue código
* NO generes ejemplos genéricos: adapta todo a la implementación real del proyecto

## Objetivo

Generar una suite inicial de tests unitarios en Jest para la funcionalidad de inserción de candidatos en base de datos.

Los tests deben cubrir al menos:

1. Validación de datos de entrada
2. Persistencia en base de datos

## Requisitos

* Usar Jest con TypeScript
* Usar `describe` y `test`
* Nombres de tests claros
* Separar los tests en:

  * Validación
  * Persistencia
* Incluir al menos:

  * un test con datos válidos
  * un test con datos inválidos
  * un test que verifique el guardado en base de datos
* Mockear cualquier interacción con base de datos (no usar DB real)

## Archivos a generar

Genera el contenido completo de:

1. backend/src/tests/tests-ei.test.ts
2. prompts/prompts-ei.md

## Comportamiento esperado

* Analiza el código real del proyecto antes de generar los tests
* Identifica correctamente funciones, dependencias y posibles mocks
* Evita sobreingeniería
* Genera código listo para copiar y pegar

## Formato de salida

Devuélveme únicamente:

1. El contenido completo de tests-ei.test.ts
2. El contenido completo de prompts-ei.md

Sin explicaciones adicionales.

# 2 Prompt

Actúa como un desarrollador backend senior experto en TypeScript, Jest y TDD.

Quiero que trabajes directamente sobre los archivos de mi proyecto utilizando el contexto disponible en el entorno (plugin/editor).

## Archivos de contexto analizados

* backend/src/application/services/candidateService.ts
* backend/src/application/validator.ts
* backend/src/domain/models/Candidate.ts
* backend/src/domain/models/Education.ts
* backend/src/domain/models/WorkExperience.ts
* backend/src/domain/models/Resume.ts

## Objetivo

Generar una suite completa de tests unitarios en Jest para `addCandidate`, mockeando todas las dependencias de Prisma.

## Decisiones técnicas requeridas

1. `jest.mock()` completo de los 4 modelos de dominio (instancian PrismaClient al nivel de módulo)
2. `mockImplementation` en `beforeEach` para inicializar `education`, `workExperience`, `resumes` como arrays vacíos en el mock de Candidate (necesario para que `.push()` no falle)
3. Acceder a instancias mediante `MockClass.mock.results[0].value` (no `instances[0]`) cuando el mock devuelve un nuevo objeto en lugar de `this`
4. Error P2002 construido con `Object.assign(new Error(...), { code: 'P2002' })` para que `error.code === 'P2002'` funcione
5. Los errores de validación quedan wrapped como `"Error: Invalid name"` por el `throw new Error(error)` de `addCandidate`; `toThrow('Invalid name')` funciona por substring 