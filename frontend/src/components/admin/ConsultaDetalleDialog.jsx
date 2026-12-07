import { useEffect, useRef, useState } from "react";
import { Mail } from "lucide-react";
import Button from "../common/Button.jsx";
import Input from "../common/Input.jsx";
import EstadoConsultaBadge from "./EstadoConsultaBadge.jsx";
import {
  ESTADOS_CONSULTA,
  MAX_COMENTARIO,
  formatFecha,
} from "../../utils/consulta.js";

// Detalle de una consulta en un <dialog> modal, con el cambio de estado y el
// comentario interno.
//   - `ocupado`: hay un cambio de estado en curso (se bloquean los botones).
//   - `guardandoComentario`: el comentario se está guardando.
//   - `onEstado(consulta, nuevoEstado)`, `onComentario(consulta, texto)`, `onCerrar()`.
export default function ConsultaDetalleDialog({
  consulta,
  ocupado,
  guardandoComentario,
  onEstado,
  onComentario,
  onCerrar,
}) {
  const ref = useRef(null);
  const {
    nombre,
    email,
    telefono,
    asunto,
    mensaje,
    comentario,
    estado,
    fecha,
  } = consulta;
  // `borrador` en null = el textarea muestra el comentario guardado. Al guardar
  // se vuelve a null, así el campo queda sincronizado con lo que devolvió el back.
  const [borrador, setBorrador] = useState(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const comentarioGuardado = comentario ?? "";
  const comentarioActual = borrador ?? comentarioGuardado;
  const hayCambiosComentario = comentarioActual.trim() !== comentarioGuardado;

  // Si el guardado falla, el padre devuelve false y el texto queda a la vista.
  const guardarComentario = async () => {
    const guardado = await onComentario(consulta, comentarioActual.trim());
    if (guardado) setBorrador(null);
  };

  const responder = `mailto:${email}?subject=${encodeURIComponent(`Re: ${asunto}`)}`;

  return (
    <dialog
      ref={ref}
      aria-labelledby="consulta-titulo"
      onCancel={(e) => {
        e.preventDefault(); // Escape: lo maneja el padre
        onCerrar();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onCerrar();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-2xl rounded-xl p-0 shadow-xl backdrop:bg-black/50"
    >
      <div className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2
            id="consulta-titulo"
            className="min-w-0 break-words font-editorial text-xl font-bold text-stone-900"
          >
            {asunto}
          </h2>
          <EstadoConsultaBadge estado={estado} />
        </div>

        <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
              De
            </dt>
            <dd className="mt-0.5 break-words text-stone-900">{nombre}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
              Recibida
            </dt>
            <dd className="mt-0.5 text-stone-900">{formatFecha(fecha)}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
              Email
            </dt>
            <dd className="mt-0.5 break-all">
              <a
                href={responder}
                target="_blank"
                rel="noreferrer noopener"
                className="text-brand-terracotta hover:underline"
              >
                {email}
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
              Teléfono
            </dt>
            <dd className="mt-0.5">
              {telefono ? (
                <a
                  href={`tel:${telefono.replace(/[^\d+]/g, "")}`}
                  className="text-brand-terracotta hover:underline"
                >
                  {telefono}
                </a>
              ) : (
                <span className="text-brand-muted">No indicó</span>
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-brand-muted">
            Mensaje
          </h3>
          {/* whitespace-pre-wrap respeta los saltos de línea que escribió la persona */}
          <p className="mt-1.5 max-h-72 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-stone-50 p-4 text-sm text-stone-800">
            {mensaje}
          </p>
        </div>

        <div className="mt-6 border-t border-stone-200 pt-5">
          <p
            className="mb-2 text-sm font-semibold text-stone-800"
            id="consulta-estado-label"
          >
            Cambiar estado
          </p>
          <div
            role="group"
            aria-labelledby="consulta-estado-label"
            className="flex flex-wrap gap-2"
          >
            {ESTADOS_CONSULTA.map((e) => (
              <Button
                key={e.value}
                size="sm"
                variant={e.value === estado ? "primary" : "secondary"}
                aria-pressed={e.value === estado}
                disabled={ocupado || e.value === estado}
                onClick={() => onEstado(consulta, e.value)}
              >
                {e.label}
              </Button>
            ))}
          </div>
        </div>

        <div className="mt-6 border-t border-stone-200 pt-5">
          <Input
            id="consulta-comentario"
            as="textarea"
            rows={3}
            label="Comentario"
            optional
            maxLength={MAX_COMENTARIO}
            value={comentarioActual}
            onChange={(e) => setBorrador(e.target.value)}
            hint="Comentario interno, no puede ser visto por cliente"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-brand-muted" aria-hidden="true">
              {comentarioActual.length}/{MAX_COMENTARIO}
            </p>
            <Button
              size="sm"
              loading={guardandoComentario}
              disabled={!hayCambiosComentario}
              onClick={guardarComentario}
            >
              {guardandoComentario ? "Guardando…" : "Guardar comentario"}
            </Button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <a
            href={responder}
            target="_blank"
            rel="noreferrer noopener"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 transition-colors hover:border-brand-terracotta hover:text-brand-terracotta"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Responder por email
            <span className="sr-only">(se abre en una pestaña nueva)</span>
          </a>
          <Button onClick={onCerrar} autoFocus>
            Cerrar
          </Button>
        </div>
      </div>
    </dialog>
  );
}
