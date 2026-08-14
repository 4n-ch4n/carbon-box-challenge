/**
 * Placeholder visual compartido por todos los componentes de
 * features/document-processing/ que todavia no estan implementados. A
 * diferencia de los stubs del backend (que hacen `throw new Error(...)`),
 * un componente de React que lanza en el render tumba toda la pagina via
 * el error boundary de Next — nada util para verificar que el resto del
 * shell (Layout, navegacion, rutas) funciona mientras se implementa cada
 * pieza. Por eso estos stubs renderizan esto en vez de lanzar.
 */
export function TodoPlaceholder({
  componentName,
  hint,
}: {
  componentName: string;
  hint: string;
}): React.JSX.Element {
  return (
    <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
      <p className="font-medium text-slate-700">🚧 {componentName} — pendiente de implementar</p>
      <p className="mt-1">{hint}</p>
    </div>
  );
}
