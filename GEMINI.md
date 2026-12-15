# GEMINI.md — Code Style Guide

## General Code Style Rules

All AI agents must respect the strict style guide enforced in the project:

- **Indentation**: Exactly 2 spaces. Never use tabs.
- **Semicolons**: Never write trailing semicolons in JS/TS.
- **Quotes**: Single quotes (`'`) for string literals in JS/TS/CSS. Double quotes (`"`) only in HTML attributes or JSON.
- **Control Structures**: Always wrap control structures (`if`, `for`, `switch`, etc.) in braces `{}`. No single-line shorthand statement structures.
- **Vertical Spacing**: Ensure there is one empty line before and after control structures and variable declaration blocks (`const`, `let`, `var`).
- **Inline Objects**: Always add whitespace padding inside inline object declarations, e.g., `{ key: 'value' }`.
- **Parentheses Spacing**: Never add spaces inside parentheses in functions, control structures (`if`, `for`, `while`, `switch`), class methods/constructors, or calls, e.g., `(param)` instead of `( param )`.
- **Brackets Spacing**: Never add spaces inside square brackets for arrays or computed property access, e.g., `[1]`, `[1, 2]`, `arr[0]` instead of `[ 1 ]` or `arr[ 0 ]`.
- **Blocks & Keywords Spacing**: Always add a space before block opening braces (`{`) and around keywords (`if (`, `else {`, `for (`, `while (`, `switch (`, `function fn() {`, `class Foo {`).
- **End of File**: All files must end with exactly one blank line.
- **Max column**: The code must be kept within 80 columns (`@stylistic/max-len: 80`).

### Code Style and Formatting Conventions

This section governs the visual styling, formatting, and structural constraints of all code files in the project. AI assistants must adhere strictly to these rules when creating or editing files.

#### Formatting Rules

1. **Indentation**:
   - Use exactly **2 spaces** for indentation. Never use tabs.
   - This applies to all code blocks in all file types (`.ts`, `.js`, `.html`, `.css`, `.scss`, `.json`, `.md`, `.mjs`, `.cjs`).

2. **Semicolons**:
   - **Never** use semicolons (`;`) at the end of statements in JavaScript and TypeScript, unless they are syntax-critical.

3. **Quotes**:
   - Use single quotes (`'`) for string literals in JavaScript, TypeScript, and CSS/SCSS, unless double quotes are required (e.g., in JSON or HTML attribute values).

4. **Braces for Control Structures**:
   - All control structures (such as `if`, `else`, `for`, `while`, `switch`) **must** use block braces `{}`.
   - Single-line control statements without braces are strictly prohibited.
   - Example:

     ```typescript
     // Correct
     if (condition) {
       doSomething()
     }

     // Incorrect
     if (condition) doSomething()
     ```

5. **Spacing Around Control Structures and Variables**:
   - Always leave **one empty line before and after** each control structure (`if`, `for`, `while`, `switch`, etc.) and variable declaration block (`const`, `let`, `var`).
   - Example:

     ```typescript
     const stepX = toPixels(cellWidth.value, unit)

     if (gridType.value === GRID_TYPE_SQUARE) {
       stepY = stepX
     }

     const freq = Number(masterLinesEach.value)
     ```

6. **Object Literal Spacing**:
   - Always leave blank spaces inside the braces for inline object declarations.
   - Example:

     ```typescript
     // Correct
     const options = { some: 'thing' }

     // Incorrect
     const options = {some:'thing'}
     ```

7. **End of File**:
   - Every file must end with exactly **one trailing empty line**.

8. **Function Parameters**:
   - For functions with more than 2 params, set an object as params:

     ```javascript
     // Correct
     function getData({ data, pagination, meta }) {}

     // Incorrect
     function getData(data, pagination, meta) {}
     ```

9. **Max Column Width (80 columns)**:
   - All lines of code, templates, and styles must be kept within **80 columns** (`@stylistic/max-len: 80`).

10. **Protocolo y Convenciones de Versionado (SemVer)**:
    - La versión se gestiona centralizada en `package.json` (`"version": "X.Y.Z"`).
    - Criterios para incremento de versiones mediante `pnpm`:
      - `pnpm version patch --no-git-tag-version`: Para **corrección de errores (bugfixes)**, parches de dependencias o refactorizaciones internas que no añaden nuevas funciones. (Ej: `0.1.0` ➔ `0.1.1`).
      - `pnpm version minor --no-git-tag-version`: Para **nuevas características o módulos funcionales** retrocompatibles. (Ej: `0.1.0` ➔ `0.2.0`).
      - `pnpm version major --no-git-tag-version`: Reservado para **lanzamiento inicial v1.0.0, cambios de arquitectura incompatibles** o reescrituras mayores.
    - **IMPORTANTE:** Siempre usar la bandera `--no-git-tag-version` (o modificar directamente `package.json`) para evitar que `npm`/`pnpm` intente ejecutar commits o tags de git automáticamente, cumpliendo la regla de no realizar commits no solicitados.
