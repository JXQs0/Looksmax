import Link from "next/link";
import { ArrowUpRight, BookOpen, Users, Sparkles, ShieldCheck } from "lucide-react";
import { CATEGORIES } from "@/lib/constants";

const featured = [
  {
    tag: "GUIA · PELE",
    title: "Uma rotina de skincare que faz sentido",
    desc: "O básico bem feito: limpeza, hidratação, proteção solar e consistência.",
    time: "8 min de leitura"
  },
  {
    tag: "DISCUSSÃO · CABELO",
    title: "Como encontrar um corte que combina com você",
    desc: "Formato, textura, manutenção e referências para conversar com seu barbeiro.",
    time: "Comunidade"
  },
  {
    tag: "GUIA · ESTILO",
    title: "Construindo um guarda-roupa versátil",
    desc: "Peças essenciais, caimento e combinações sem precisar seguir toda tendência.",
    time: "6 min de leitura"
  }
];

export default function Home() {
  return (
    <main>
      <section className="shell pt-14 sm:pt-24 pb-16">
        <div className="max-w-4xl">
          <p className="eyebrow flex items-center gap-2">
            <Sparkles size={14} /> Aparência. Conhecimento. Comunidade.
          </p>
          <h1 className="mt-6 text-5xl sm:text-7xl lg:text-[88px] leading-[.98] font-black tracking-[-.075em]">
            Evolua seu estilo.
            <br />
            <span className="text-accent">Compartilhe</span> o processo.
          </h1>
          <p className="mt-7 max-w-2xl text-base sm:text-lg leading-8 muted">
            Um espaço para aprender, trocar experiências e conversar sobre aparência,
            autocuidado e estilo — sem promessas milagrosas e sem julgamentos.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/community"
              className="rounded-full bg-accent px-6 py-3.5 text-sm font-bold text-ink inline-flex items-center gap-2"
            >
              Explorar comunidade <ArrowUpRight size={17} />
            </Link>
            <Link
              href="/guides"
              className="rounded-full border border-line px-6 py-3.5 text-sm font-semibold hover:border-gray-500"
            >
              Ler os guias
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-16">
          {[
            ["01", "Aprender", "Guias práticos"],
            ["02", "Compartilhar", "Posts e fotos"],
            ["03", "Conversar", "Fóruns por tema"],
            ["04", "Descobrir", "Pessoas e ideias"]
          ].map(([n, t, d]) => (
            <div key={n} className="panel p-5">
              <p className="eyebrow">{n}</p>
              <h3 className="mt-5 font-bold text-lg">{t}</h3>
              <p className="muted text-sm mt-1">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-[#0d0f12] py-14">
        <div className="shell">
          <div className="flex items-end justify-between gap-4 mb-7">
            <div>
              <p className="eyebrow mb-2">Explore por assunto</p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                O que te interessa?
              </h2>
            </div>
            <Link href="/discover" className="text-sm text-accent">
              Ver tudo ↗
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/guides?cat=${encodeURIComponent(c.name)}`}
                className="rounded-full border border-line px-4 py-2.5 text-sm text-gray-300 hover:border-accent hover:text-accent"
              >
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="shell py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="eyebrow mb-2">Comece por aqui</p>
            <h2 className="text-3xl font-bold tracking-tight">Conteúdo em destaque</h2>
          </div>
          <Link href="/guides" className="hidden sm:block text-sm text-accent">
            Biblioteca completa ↗
          </Link>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {featured.map((f, i) => (
            <article key={f.title} className="panel p-6 flex flex-col min-h-[250px]">
              <p className="eyebrow">{f.tag}</p>
              <h3 className="text-xl font-bold leading-snug mt-6">{f.title}</h3>
              <p className="muted text-sm leading-6 mt-3">{f.desc}</p>
              <div className="mt-auto pt-7 flex justify-between text-xs muted">
                <span>{f.time}</span>
                <span>0{i + 1}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="shell pb-16">
        <div className="panel p-7 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-7">
          <div className="max-w-xl">
            <p className="eyebrow mb-3">Faça parte</p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-[-.04em]">
              Sua experiência também pode ajudar alguém.
            </h2>
            <p className="muted mt-3 leading-7">
              Crie sua conta para publicar fotos, comentar, publicar guias e participar das discussões.
            </p>
          </div>
          <Link
            href="/login"
            className="shrink-0 rounded-full bg-accent px-6 py-3.5 text-center text-sm font-bold text-ink"
          >
            Criar minha conta <ArrowUpRight className="inline ml-1" size={16} />
          </Link>
        </div>
      </section>

      <section className="shell pb-4 grid sm:grid-cols-3 gap-4 text-sm muted">
        <div className="flex gap-3">
          <BookOpen className="text-accent shrink-0" /> Conteúdo organizado e pesquisável
        </div>
        <div className="flex gap-3">
          <Users className="text-accent shrink-0" /> Comunidade com perfis próprios
        </div>
        <div className="flex gap-3">
          <ShieldCheck className="text-accent shrink-0" /> Respeito, privacidade e moderação
        </div>
      </section>
    </main>
  );
}
