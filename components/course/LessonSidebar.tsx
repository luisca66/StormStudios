"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { getAllLessons, getCourseConfig, getLessonUrlSlug, getLessonStatus } from "@/lib/course";
import type { Locale } from "@/i18n/routing";
import type { LessonConfig } from "@/types/course";

type Props = {
  currentSlug: string;
  locale: string;
};

export default function LessonSidebar({ currentSlug, locale }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  function close() { setIsOpen(false); openRef.current?.focus(); }
  useEffect(() => {
    if (!isOpen || window.matchMedia("(min-width: 768px)").matches) return;
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (window.matchMedia("(min-width: 768px)").matches) return;
      if (event.key === "Escape") { setIsOpen(false); openRef.current?.focus(); }
      if (event.key !== "Tab") return;
      const items = panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
      if (!items?.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen]);
  const lessons = getAllLessons();
  const course = getCourseConfig();
  const es = locale === "es";

  return (
    <>
      {/* Botón móvil para abrir el índice */}
      <button
        ref={openRef}
        aria-expanded={isOpen}
        aria-controls="course-sidebar"
        onClick={() => setIsOpen(true)}
        className="md:hidden fixed bottom-6 right-6 z-40 bg-blue-600 text-white rounded-full w-12 h-12 flex items-center justify-center shadow-lg hover:bg-blue-700 transition"
        aria-label={es ? "Ver índice del curso" : "View course index"}
      >
        <span className="text-xl">☰</span>
      </button>

      {/* Overlay móvil */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={close}
        />
      )}

      {/* Sidebar */}
      <aside
        ref={panelRef}
        id="course-sidebar"
        className={`
          fixed md:sticky left-0 md:left-auto top-16 md:top-20 z-50 md:z-auto
          h-[calc(100%-4rem)] md:h-auto md:max-h-[calc(100vh-5rem)]
          w-72 md:w-64
          bg-[#0c0c14] border-r md:border border-white/10 md:rounded-xl
          overflow-y-auto
          transition-transform md:transition-none
          ${isOpen ? "visible translate-x-0" : "invisible md:visible -translate-x-full md:translate-x-0"}
          shadow-xl md:shadow-none
          flex-shrink-0
        `}
      >
        {/* Header del sidebar */}
        <div className="sticky top-0 bg-[#0c0c14] border-b border-white/10 p-4 flex items-center justify-between">
          <h2 className="font-bold text-sm text-[#f0eeff] uppercase tracking-wide">
            {course.title[locale as "es" | "en"]}
          </h2>
          <button
            ref={closeRef}
            onClick={close}
            className="md:hidden text-gray-300 hover:text-white p-1"
            aria-label={es ? "Cerrar" : "Close"}
          >
            ✕
          </button>
        </div>

        {/* Lista de lecciones por módulo */}
        <nav className="p-3">
          {course.modules.map((mod) => {
            const modLessons = lessons.filter((l) => l.module === mod.id);
            if (modLessons.length === 0) return null;
            return (
              <div key={mod.id} className="mb-4">
                <p className="text-xs font-semibold text-violet-200 uppercase tracking-wider px-2 mb-1">
                  {mod.title[locale as "es" | "en"]}
                </p>
                {modLessons.map((lesson) => (
                  <LessonLink
                    key={lesson.slug}
                    lesson={lesson}
                    locale={locale}
                    isActive={lesson.slug === currentSlug}
                    onNavigate={() => setIsOpen(false)}
                  />
                ))}
              </div>
            );
          })}

          {/* Próximas lecciones */}
          <div className="mt-2 px-2 py-3 bg-white/5 rounded-lg border border-dashed border-white/15">
            <p className="text-xs text-gray-300 text-center">
              {es
                ? "📚 Más lecciones próximamente"
                : "📚 More lessons coming soon"}
            </p>
          </div>
        </nav>
      </aside>
    </>
  );
}

function LessonLink({
  lesson,
  locale,
  isActive,
  onNavigate,
}: {
  lesson: LessonConfig;
  locale: string;
  isActive: boolean;
  onNavigate: () => void;
}) {
  const localizedSlug = getLessonUrlSlug(lesson, locale as Locale);

  return (
    <Link
      href={{
        pathname: "/curso-armonia/[slug]",
        params: { slug: localizedSlug },
      }}
      onClick={onNavigate}
      className={`
        flex items-center gap-2 px-2 py-2 rounded-lg text-sm transition-all
        ${
          isActive
            ? "bg-violet-500/25 text-violet-100 font-semibold"
            : "text-gray-300 hover:bg-white/10 hover:text-white"
        }
      `}
    >
      <span
        className={`
          w-6 h-6 rounded-full text-xs flex items-center justify-center flex-shrink-0 font-bold
          ${isActive ? "bg-violet-600 text-white" : "bg-white/10 text-gray-300"}
        `}
      >
        {lesson.lessonNumber ?? "·"}
      </span>
      <span className="line-clamp-2">
        {lesson.title[locale as "es" | "en"]}
      </span>
      {getLessonStatus(lesson, locale) === "construction" && (
        <span className="ml-auto flex-shrink-0 text-xs" title="En construcción">🚧</span>
      )}
    </Link>
  );
}
