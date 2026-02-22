import React, { useState } from "react";
import placeholder from "@/assets/placeholder.svg";
import {
    Phone,
    Mail,
    Instagram,
    Linkedin,
    MessageCircle,
    MapPin,
    Clock,
    Star
} from "lucide-react";

// ─── Constantes de Contato ────────────────────────────────────────────────────
// Altere aqui para personalizar o template sem tocar no JSX
const PHONE_NUMBER = "(11) 99999-9999";
const PHONE_HREF = "tel:11999999999";
const EMAIL = "contato@brandname.com";
const WHATSAPP_URL = "https://wa.me/5511999999999";
const ADDRESS = "Av. Digital, 1000 - Inovação";
const BUSINESS_HOURS = "Segunda a Sexta, das 09h às 18h";
// ─────────────────────────────────────────────────────────────────────────────

// Ícone SVG oficial do WhatsApp (para máxima fidelidade visual)
const WhatsAppIcon = () => (
    <svg viewBox="0 0 24 24" className="w-7 h-7 fill-current" xmlns="http://www.w3.org/2000/svg">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
);

const getInitials = (name: string) =>
    name.split(" ").slice(0, 2).map(n => n[0]).join("").toUpperCase();

const Index = () => {
    const [activeFaq, setActiveFaq] = useState<number | null>(null);

    const testimonials = [
        { name: "João Silva", role: "CEO, TechFlow", rating: 5, text: "Este template mudou nossa forma de lançar landing pages. A performance é simplesmente imbatível." },
        { name: "Maria Oliveira", role: "Designer, Creative Hub", rating: 5, text: "O design system baseado em HSL facilita muito a customização. Em minutos o site estava com a nossa cara." },
        { name: "Carlos Santos", role: "Marketing, Growth Co", rating: 5, text: "SEO de verdade. Nossas páginas começaram a indexar muito mais rápido com a pré-renderização." },
    ];

    const services = [
        { num: "01", title: "Serviço Principal", desc: "Descreva aqui o principal benefício ou serviço que você oferece ao seu cliente." },
        { num: "02", title: "Diferencial Chave", desc: "Destaque o que torna a sua solução única e superior às alternativas do mercado." },
        { num: "03", title: "Resultado Garantido", desc: "Mostre o resultado concreto que o cliente pode esperar ao contratar você." },
    ];

    const faqs = [
        { q: "Como funciona a pré-renderização?", a: "Utilizamos o Puppeteer para capturar o DOM final após o carregamento do React, gerando um HTML estático completo para os motores de busca." },
        { q: "Posso mudar as cores facilmente?", a: "Sim! Todas as cores principais são controladas por variáveis HSL no arquivo index.css." },
        { q: "O template é responsivo?", a: "Totalmente. Utilizamos Tailwind CSS para garantir que seu site brilhe em qualquer tamanho de tela." },
    ];

    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="h-20 border-b border-border flex items-center px-8 sticky top-0 bg-background/80 backdrop-blur-md z-50">
                {/* Logo - Esquerda */}
                <div className="flex-1">
                    <div className="font-bold text-xl tracking-tight">BRAND_NAME</div>
                </div>

                {/* Menu - Centralizado */}
                <nav className="hidden md:flex gap-8 text-sm font-medium">
                    <a href="#home" className="hover:text-primary transition-colors">Home</a>
                    <a href="#servicos" className="hover:text-primary transition-colors">Serviços</a>
                    <a href="#depoimentos" className="hover:text-primary transition-colors">Depoimentos</a>
                    <a href="#faq" className="hover:text-primary transition-colors">FAQ</a>
                    <a href="#contato" className="hover:text-primary transition-colors">Contato</a>
                </nav>

                {/* Ações e Sociais - Direita */}
                <div className="flex-1 flex items-center justify-end gap-6">
                    <div className="hidden lg:flex items-center gap-4 text-muted-foreground">
                        <a href={PHONE_HREF} className="hover:text-primary transition-colors"><Phone className="w-4 h-4" /></a>
                        <a href={`mailto:${EMAIL}`} className="hover:text-primary transition-colors"><Mail className="w-4 h-4" /></a>
                        <div className="w-[1px] h-4 bg-border mx-1"></div>
                        <a href="#" className="hover:text-primary transition-colors"><Instagram className="w-4 h-4" /></a>
                        <a href="#" className="hover:text-primary transition-colors"><Linkedin className="w-4 h-4" /></a>
                        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors"><MessageCircle className="w-4 h-4" /></a>
                    </div>
                </div>
            </header>

            <main>
                {/* Hero Section */}
                <section id="home" className="py-24 px-8 max-w-6xl mx-auto text-center">
                    <h1 className="text-5xl md:text-7xl font-extrabold tracking-tighter mb-6 bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">
                        Sua Mensagem de Impacto <br /> Começa Aqui.
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
                        Este é um template de alta performance. O conteúdo que você está vendo já foi pré-renderizado pelo servidor, garantindo SEO máximo e velocidade instantânea.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button type="button" className="bg-primary text-primary-foreground h-12 px-8 rounded-full font-semibold text-lg hover:shadow-lg transition-all">
                            Agendar Conversa
                        </button>
                        <button type="button" className="border border-border h-12 px-8 rounded-full font-semibold text-lg hover:bg-accent transition-all">
                            Ver Projetos
                        </button>
                    </div>
                </section>

                {/* Info Section / Serviços */}
                <section id="servicos" className="py-20 bg-muted/30 px-8">
                    <div className="max-w-6xl mx-auto mb-16 text-center">
                        <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Nossos Serviços</h2>
                        <p className="text-muted-foreground">Soluções pensadas para o crescimento do seu negócio.</p>
                    </div>
                    <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-12 text-center">
                        {services.map((s) => (
                            <div key={s.num} className="space-y-4">
                                <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mx-auto text-primary font-bold">{s.num}</div>
                                <h3 className="text-xl font-bold">{s.title}</h3>
                                <p className="text-muted-foreground">{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Testimonials Section */}
                <section id="depoimentos" className="py-24 px-8 max-w-6xl mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">O que dizem nossos clientes</h2>
                        <p className="text-muted-foreground">Histórias reais de quem já escalou com nossa estrutura.</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {testimonials.map((t, i) => (
                            <div key={i} className="bg-card border border-border p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col gap-4">
                                {/* Estrelas */}
                                <div className="flex gap-1">
                                    {Array.from({ length: t.rating }).map((_, j) => (
                                        <Star key={j} className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                    ))}
                                </div>
                                <p className="text-muted-foreground italic flex-1">&quot;{t.text}&quot;</p>
                                {/* Avatar com iniciais */}
                                <div className="flex items-center gap-4 mt-2">
                                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                                        {getInitials(t.name)}
                                    </div>
                                    <div>
                                        <h4 className="font-bold leading-none">{t.name}</h4>
                                        <span className="text-xs text-muted-foreground">{t.role}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* FAQ Section */}
                <section id="faq" className="py-24 px-8 bg-muted/20">
                    <div className="max-w-3xl mx-auto mb-16 text-center">
                        <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Perguntas Frequentes</h2>
                        <p className="text-muted-foreground">Tudo o que você precisa saber para começar agora mesmo.</p>
                    </div>
                    <div className="max-w-3xl mx-auto">
                        <div className="space-y-4">
                            {faqs.map((faq, i) => (
                                <div key={i} className="border border-border rounded-xl bg-card overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                                        className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-muted/50 transition-colors"
                                    >
                                        <span className="font-semibold">{faq.q}</span>
                                        <span className={`text-2xl transition-transform ${activeFaq === i ? 'rotate-45' : ''}`}>+</span>
                                    </button>
                                    <div className={`px-6 overflow-hidden transition-all duration-300 ${activeFaq === i ? 'max-h-40 py-4 opacity-100' : 'max-h-0 opacity-0'}`}>
                                        <p className="text-muted-foreground leading-relaxed">{faq.a}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Contact Section */}
                <section id="contato" className="py-24 px-8 max-w-6xl mx-auto">
                    <div className="grid md:grid-cols-2 gap-16 items-start">
                        {/* Esquerda: Título, Informações e Formulário */}
                        <div className="space-y-10">
                            <div>
                                <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tighter">Vamos construir <br /> algo incrível?</h2>
                                <p className="text-lg text-muted-foreground leading-relaxed mb-8">Estamos prontos para transformar sua ideia em uma experiência digital de alta performance.</p>

                                <div className="space-y-6">
                                    <div className="flex items-center gap-4 group">
                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                            <MapPin className="w-5 h-5" />
                                        </div>
                                        <p className="font-medium">{ADDRESS}</p>
                                    </div>
                                    <div className="flex items-center gap-4 group">
                                        <a href={PHONE_HREF} className="flex items-center gap-4 group w-full">
                                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                <Phone className="w-5 h-5" />
                                            </div>
                                            <p className="font-medium">{PHONE_NUMBER}</p>
                                        </a>
                                    </div>
                                    <div className="flex items-center gap-4 group">
                                        <a href={`mailto:${EMAIL}`} className="flex items-center gap-4 group w-full">
                                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                <Mail className="w-5 h-5" />
                                            </div>
                                            <p className="font-medium">{EMAIL}</p>
                                        </a>
                                    </div>
                                    <div className="flex items-center gap-4 group pt-2 border-t border-border/50">
                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                            <Clock className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-xs uppercase tracking-wider text-muted-foreground opacity-70">Horário de Atendimento</p>
                                            <p className="font-medium">{BUSINESS_HOURS}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Formulário — integre com seu backend ou serviço (ex: Formspree, EmailJS) */}
                            <form className="bg-card border border-border p-8 rounded-3xl shadow-xl space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Nome</label>
                                        <input type="text" className="w-full bg-muted/50 border-none rounded-lg p-3 focus:ring-2 ring-primary transition-all outline-none" placeholder="Seu nome" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">E-mail</label>
                                        <input type="email" className="w-full bg-muted/50 border-none rounded-lg p-3 focus:ring-2 ring-primary transition-all outline-none" placeholder="seu@email.com" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Mensagem</label>
                                    <textarea className="w-full bg-muted/50 border-none rounded-lg p-3 h-32 focus:ring-2 ring-primary transition-all outline-none" placeholder="Como podemos ajudar?"></textarea>
                                </div>
                                <button type="submit" className="w-full bg-primary text-primary-foreground h-14 rounded-xl font-bold text-lg hover:shadow-2xl transition-all">
                                    Enviar Mensagem
                                </button>
                            </form>
                        </div>

                        {/* Direita: Apenas Mapa */}
                        <div className="h-full">
                            {/* Google Maps Placeholder */}
                            <div className="w-full h-full min-h-[450px] rounded-3xl overflow-hidden border border-border bg-muted relative group">
                                <img src={placeholder} alt="Google Maps Placeholder" className="w-full h-full object-cover opacity-20 grayscale group-hover:opacity-30 transition-opacity" />
                                <div className="absolute inset-0 flex items-center justify-center text-center px-6">
                                    <div className="bg-background/80 backdrop-blur-sm px-6 py-4 rounded-3xl border border-border flex flex-col items-center gap-4 shadow-xl">
                                        <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                                            <div className="w-4 h-4 bg-primary rounded-full animate-pulse"></div>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="font-bold tracking-tight">Localização do Projeto</p>
                                            <p className="text-xs text-muted-foreground">Integre seu Google Maps aqui</p>
                                        </div>
                                        <button type="button" className="bg-primary text-primary-foreground px-4 py-2 rounded-full text-xs font-bold hover:scale-105 transition-transform">
                                            Ver no Google Maps
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="py-12 border-t border-border text-center text-sm text-muted-foreground bg-muted/5">
                <div className="max-w-6xl mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-8 mb-8">
                    <div className="font-bold text-xl text-foreground">BRAND_NAME</div>
                    <div className="flex gap-3">
                        <a href={PHONE_HREF} className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center hover:text-primary hover:border-primary transition-all shadow-sm"><Phone className="w-4 h-4" /></a>
                        <a href={`mailto:${EMAIL}`} className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center hover:text-primary hover:border-primary transition-all shadow-sm"><Mail className="w-4 h-4" /></a>
                        <div className="w-[1px] h-6 bg-border mx-2 self-center hidden sm:block"></div>
                        <a href="#" className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center hover:text-primary hover:border-primary transition-all shadow-sm"><Instagram className="w-4 h-4" /></a>
                        <a href="#" className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center hover:text-primary hover:border-primary transition-all shadow-sm"><Linkedin className="w-4 h-4" /></a>
                        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-background border border-border flex items-center justify-center hover:text-primary hover:border-primary transition-all shadow-sm"><MessageCircle className="w-4 h-4" /></a>
                    </div>
                </div>
                <p>&copy; {new Date().getFullYear()} BRAND_NAME. Todos os direitos reservados.</p>
            </footer>

            {/* Floating WhatsApp Button */}
            <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="fixed bottom-8 right-8 w-14 h-14 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform z-[100] group"
                aria-label="Contato via WhatsApp"
            >
                <div className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-20 group-hover:hidden"></div>
                <WhatsAppIcon />
            </a>
        </div>
    );
};

export default Index;
