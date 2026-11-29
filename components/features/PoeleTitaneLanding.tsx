"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ShieldCheck,
  Truck,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Check,
  Flame,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  Award,
  ArrowRight,
  Clock,
  Star,
  Utensils,
  Droplets,
  MessageCircle,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import UmeiStyleOrderSection, { BundleOption } from "@/components/features/UmeiStyleOrderSection";
import StickyMobileCtaBar from "@/components/features/StickyMobileCtaBar";
import ExitIntentModal from "@/components/features/ExitIntentModal";
import { trackViewContent, trackAddToCart, trackInitiateCheckout } from "@/lib/metaPixel";
import { saveNewOrder } from "@/lib/ordersStorage";
import { markLeadConverted, saveOrUpdateLead } from "@/lib/leadsStorage";
import { usePagePresence } from "@/hooks/usePagePresence";

// ── PILIER 1 : OFFRE UNIQUE HARMONISÉE (19 900 FCFA) ──
const BUNDLES: BundleOption[] = [
  {
    id: "solo",
    name: "Poêle Titane Pur Forgée 30 cm Sans Revêtement™",
    subtitle:
      "Coffret complet : Poêle grand format 30 cm (12 pouces) en titane/inox forgé + couvercle en verre trempé + spatule inox offerte",
    price: 19900,
    originalPrice: 32000,
    savings: 12100,
    quantity: 1,
    popular: true,
  },
];

// ── RÈGLE DU CARROUSEL : EXACTEMENT 5 VISUELS NARRATIFS ──
const HERO_IMAGES = [
  {
    src: "/images/poele-titane/hero-1.jpg",
    alt: "Poêle Titane Pur 30 cm avec couvercle en verre trempé et spatule inox",
  },
  {
    src: "/images/poele-titane/hero-2.jpg",
    alt: "Poêle sans revêtement chimique avec surface forgée antiadhésive naturelle",
  },
  {
    src: "/images/poele-titane/hero-3.jpg",
    alt: "Grand format polyvalent 30 cm compatible tous feux, induction et haute température",
  },
  {
    src: "/images/poele-titane/hero-4.jpg",
    alt: "Titane pur sans revêtement toxique, compatible four et ustensiles métalliques",
  },
  {
    src: "/images/poele-titane/hero-5.jpg",
    alt: "Nettoyage facile en un seul geste avec couvercle en verre assorti",
  },
];

// ── AVIS CLIENTS VÉRIFIÉS BÉNIN ──
const REVIEWS = [
  {
    name: "Clarisse H.",
    city: "Cotonou (Fidjrossè)",
    rating: 5,
    title: "Fini les poêles noires qui s'écaillent dans la sauce !",
    comment:
      "J'en avais marre de jeter mes poêles antiadhésives tous les 4 mois dès que le revêtement noir se décollait. Celle-ci est lourde, bien forgée, je peux utiliser ma spatule en inox sans aucune rayure et le poisson ne colle pas.",
  },
  {
    name: "Inès A.",
    city: "Abomey-Calavi (Tankpè)",
    rating: 5,
    title: "Grand format 30 cm parfait pour toute la famille",
    comment:
      "La taille 30 cm est vraiment généreuse pour frire l'alloco, le poisson ou préparer un grand sauté pour les enfants. Le couvercle en verre avec le joint rouge est super propre et ça se lave en deux secondes.",
  },
  {
    name: "Pascaline K.",
    city: "Cotonou (Akpakpa)",
    rating: 5,
    title: "Vérifiée devant le livreur avant de payer",
    comment:
      "Livraison en moins de 24h. J'ai inspecté le fond forgé, le poids de la poêle, le couvercle en verre et la spatule inox avant de payer les 19 900 F. Qualité très supérieure à ce qu'on trouve habituellement.",
  },
  {
    name: "Mireille D.",
    city: "Porto-Novo",
    rating: 5,
    title: "Chauffe vite et uniformément sur ma cuisinière à gaz",
    comment:
      "Mes omelettes et steaks cuisent de façon homogène sans brûler au milieu. Même après un feu fort, un simple coup d'éponge suffit pour qu'elle redevienne brillante.",
  },
];

// ── FAQ INTERACTIVE ──
const FAQS = [
  {
    q: "Que contient exactement le coffret à 19 900 FCFA ?",
    a: "Vous recevez la poêle grand format 30 cm (12 pouces) en titane/inox forgé sans revêtement toxique, son couvercle en verre trempé avec évent vapeur, ainsi que la spatule en acier inoxydable assortie.",
  },
  {
    q: "Est-elle compatible avec les cuisinières à gaz au Bénin ?",
    a: "Oui, à 100 %. Elle fonctionne sur tous les feux : gaz (bouteille ou cuisinière), plaques électriques, vitrocéramique, induction et même au four (résiste jusqu'à très haute température).",
  },
  {
    q: "Peut-on vraiment utiliser des cuillères et spatules en métal dedans ?",
    a: "Oui ! Contrairement aux poêles en téflon classiques qui se rayent au moindre contact métallique, sa surface forgée martelée sans revêtement chimique supporte les spatules en inox sans s'écailler.",
  },
  {
    q: "Puis-je vérifier la poêle avant de payer ?",
    a: "Oui, aucune avance n'est demandée en ligne. Le livreur vous remet le colis à Cotonou, Abomey-Calavi, Porto-Novo ou partout au Bénin : vous vérifiez le poids, la surface forgée, le couvercle et la spatule avant de régler les 19 900 FCFA en espèces.",
  },
];

export default function PoeleTitaneLanding({ slug = "poele-titane" }: { slug?: string }) {
  const router = useRouter();
  const { recordInteraction } = usePagePresence(slug);
  const orderSectionRef = useRef<HTMLDivElement>(null);

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);

  const [selectedBundle, setSelectedBundle] = useState<BundleOption>(BUNDLES[0]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerPhone2, setCustomerPhone2] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [city, setCity] = useState("Cotonou");
  const [address, setAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Meta Pixel ViewContent au chargement
  useEffect(() => {
    trackViewContent({
      content_name: selectedBundle.name,
      content_ids: [slug],
      value: selectedBundle.price,
      currency: "XOF",
    });
  }, [slug, selectedBundle.name, selectedBundle.price]);

  // Pilier 3 : Carrousel auto-défilant avec pause au survol
  useEffect(() => {
    if (isHeroHovered) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isHeroHovered]);

  // Pilier 9 : Capture silencieuse des prospects dès 8 chiffres
  useEffect(() => {
    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (cleanPhone.length < 8) return;
    const timer = setTimeout(() => {
      saveOrUpdateLead({
        customer_name: customerName,
        customer_phone: cleanPhone,
        customer_phone2: customerPhone2,
        customer_email: customerEmail,
        city,
        address,
        product_slug: slug,
        product_title: "Poêle Titane Pur Forgée 30 cm Sans Revêtement™",
        bundle_name: selectedBundle.name,
        total_amount: selectedBundle.price,
      });
    }, 450);
    return () => clearTimeout(timer);
  }, [customerPhone, customerName, customerPhone2, customerEmail, city, address, selectedBundle, slug]);

  const scrollToOrder = () => {
    recordInteraction();
    trackAddToCart({
      content_name: selectedBundle.name,
      content_ids: [slug],
      value: selectedBundle.price,
      currency: "XOF",
    });
    orderSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setOrderError("");
    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (cleanPhone.length < 8) {
      setOrderError("Veuillez saisir un numéro WhatsApp valide (au moins 8 chiffres).");
      return;
    }

    setIsSubmitting(true);
    recordInteraction();
    trackInitiateCheckout({
      content_name: selectedBundle.name,
      content_ids: [slug],
      value: selectedBundle.price,
      currency: "XOF",
      customer_phone: cleanPhone,
      customer_name: customerName,
      city,
    });

    try {
      const created = await saveNewOrder({
        product_slug: slug,
        product_title: "Poêle Titane Pur Forgée 30 cm Sans Revêtement™",
        bundle_name: selectedBundle.name,
        quantity: selectedBundle.quantity || 1,
        total_amount: selectedBundle.price,
        customer_name: customerName.trim() || "Client",
        customer_phone: cleanPhone + (customerPhone2 ? ` / ${customerPhone2}` : ""),
        customer_email: customerEmail.trim() || undefined,
        shipping_city: city,
        city,
        shipping_address: address.trim(),
        address: address.trim(),
        status: "pending",
      });

      await markLeadConverted(cleanPhone, slug);

      const orderRef =
        created?.order_number || "CMD-" + Math.floor(100000 + Math.random() * 900000);

      try {
        sessionStorage.setItem(
          "isivente_last_purchase_meta",
          JSON.stringify({
            title: "Poêle Titane Pur Forgée 30 cm Sans Revêtement™",
            price: selectedBundle.price,
            quantity: selectedBundle.quantity || 1,
            customer_email: customerEmail.trim() || undefined,
          })
        );
      } catch {}

      router.push(
        `/p/${slug}/success?order=${encodeURIComponent(orderRef)}&phone=${encodeURIComponent(
          cleanPhone
        )}&name=${encodeURIComponent(customerName.trim() || "Client")}&total=${encodeURIComponent(
          String(selectedBundle.price)
        )}`
      );
    } catch (err) {
      console.error("Order submit error:", err);
      setOrderError("Erreur réseau lors de la validation. Veuillez réessayer.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#171717] font-sans antialiased pb-24 md:pb-12">
      {/* 1. BANDEAU TOP BAR CLAIR ÉPURÉ */}
      <div className="bg-[#C81E1E] text-white text-center py-2 px-4 text-xs font-medium tracking-wide">
        Livraison Express 24h au Bénin · Paiement en espèces à la réception après vérification
      </div>

      {/* 2. HEADER NAVIGATION FOND CLAIR */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-black/[0.08]">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#14281D] text-white flex items-center justify-center font-bold text-xs">
              IS
            </span>
            <span className="font-semibold text-base tracking-tight text-[#171717]">ISIVENTE</span>
          </div>
          <button
            type="button"
            onClick={scrollToOrder}
            className="px-4 py-2 rounded-xl bg-[#C81E1E] hover:bg-[#9b1c1c] text-white text-xs sm:text-sm font-semibold font-mono tabular-nums shadow-xs transition-colors cursor-pointer"
          >
            Commander (19 900 F)
          </button>
        </div>
      </header>

      {/* 3. CONTENEUR PRINCIPAL */}
      <main className="max-w-4xl mx-auto px-4 pt-6 sm:pt-10 space-y-12 sm:space-y-16">
        {/* 4. EN-TÊTE TITRE & ACCROCHE */}
        <section className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#fef2f2] border border-[#C81E1E]/20 text-[#C81E1E] text-xs font-semibold">
            <Flame className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>Grand Format 30 cm · Sans Revêtement Toxique · Couvercle &amp; Spatule Inclus</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#171717] leading-tight">
            Marre des poêles en téflon qui s&apos;écaillent dans vos repas après 3 mois ?
          </h1>
          <p className="text-sm sm:text-base text-[#525252] leading-relaxed">
            Passez à la <strong>Poêle Forgée Titane Pur 30 cm</strong> : une surface martelée naturellement antiadhésive, <strong>zéro revêtement chimique</strong>, compatible spatules en métal, gaz, induction et four — livrée avec son couvercle en verre et sa spatule inox.
          </p>
        </section>

        {/* 5. CARROUSEL HERO (EXACTEMENT 5 VISUELS, SANS BADGE SUPERPOSÉ) */}
        <section className="space-y-4">
          <div
            onMouseEnter={() => setIsHeroHovered(true)}
            onMouseLeave={() => setIsHeroHovered(false)}
            className="relative aspect-square max-w-xl mx-auto rounded-2xl overflow-hidden bg-[#faf8fc] border border-black/[0.08]"
          >
            <Image
              src={HERO_IMAGES[currentSlide].src}
              alt={HERO_IMAGES[currentSlide].alt}
              fill
              priority={currentSlide === 0}
              sizes="(max-width: 640px) 100vw, 576px"
              className="object-contain"
            />
            <button
              type="button"
              onClick={() =>
                setCurrentSlide((prev) => (prev - 1 + HERO_IMAGES.length) % HERO_IMAGES.length)
              }
              aria-label="Image précédente"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-black/[0.1] text-[#171717] flex items-center justify-center shadow-xs hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 stroke-[1.75]" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentSlide((prev) => (prev + 1) % HERO_IMAGES.length)}
              aria-label="Image suivante"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 border border-black/[0.1] text-[#171717] flex items-center justify-center shadow-xs hover:bg-white cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 stroke-[1.75]" />
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 overflow-x-auto py-1">
            {HERO_IMAGES.map((img, idx) => (
              <button
                key={img.src}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                className={`relative w-16 h-16 rounded-xl overflow-hidden border shrink-0 transition-opacity cursor-pointer ${
                  currentSlide === idx
                    ? "border-[#C81E1E] opacity-100 ring-2 ring-[#C81E1E]/20"
                    : "border-black/[0.08] opacity-60 hover:opacity-100"
                }`}
              >
                <img src={img.src} alt="" loading="lazy" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>

          {/* 6. 3 BADGES DE RÉASSURANCE */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4 max-w-xl mx-auto pt-2">
            <div className="p-3 rounded-xl bg-[#fafafa] border border-black/[0.08] text-center space-y-1">
              <Truck className="w-4 h-4 stroke-[1.75] text-[#C81E1E] mx-auto" />
              <div className="text-[11px] sm:text-xs font-semibold text-[#171717]">Livraison Express 24h</div>
              <div className="text-[10px] text-[#737373]">Cotonou, Calavi &amp; Bénin</div>
            </div>
            <div className="p-3 rounded-xl bg-[#fafafa] border border-black/[0.08] text-center space-y-1">
              <ShieldCheck className="w-4 h-4 stroke-[1.75] text-[#15803d] mx-auto" />
              <div className="text-[11px] sm:text-xs font-semibold text-[#171717]">Paiement à la Réception</div>
              <div className="text-[10px] text-[#737373]">Zéro avance demandée</div>
            </div>
            <div className="p-3 rounded-xl bg-[#fafafa] border border-black/[0.08] text-center space-y-1">
              <RefreshCw className="w-4 h-4 stroke-[1.75] text-[#171717] mx-auto" />
              <div className="text-[11px] sm:text-xs font-semibold text-[#171717]">Vérification 100%</div>
              <div className="text-[10px] text-[#737373]">Inspectez devant le livreur</div>
            </div>
          </div>
        </section>

        {/* 7. FORMULAIRE DE COMMANDE COD — IMMÉDIATEMENT APRÈS LE HERO ET LES BADGES */}
        <section ref={orderSectionRef} id="commander" className="scroll-mt-20 max-w-xl mx-auto space-y-3">
          {orderError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold text-center">
              {orderError}
            </div>
          )}
          <UmeiStyleOrderSection
            productSlug={slug}
            productTitle="Poêle Titane Pur Forgée 30 cm Sans Revêtement™"
            productImage="/images/poele-titane/hero-1.jpg"
            bundles={BUNDLES}
            selectedBundle={selectedBundle}
            onSelectBundle={setSelectedBundle}
            customerName={customerName}
            setCustomerName={setCustomerName}
            customerPhone={customerPhone}
            setCustomerPhone={setCustomerPhone}
            customerPhone2={customerPhone2}
            setCustomerPhone2={setCustomerPhone2}
            customerEmail={customerEmail}
            setCustomerEmail={setCustomerEmail}
            city={city}
            setCity={setCity}
            address={address}
            setAddress={setAddress}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmitOrder}
            accentColor="#C81E1E"
          />

          {/* BOUTON COMMANDE DIRECTE WHATSAPP BIEN VISIBLE */}
          <div className="mt-4 p-4 rounded-2xl bg-[#f0fdf4] border-2 border-[#25D366]/60 shadow-sm space-y-2.5 text-center">
            <div className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#15803d]">
              <span className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
              <span>Service Client en ligne · Cotonou &amp; Calavi</span>
            </div>
            <a
              href={`https://wa.me/2290192901817?text=${encodeURIComponent(
                "Bonjour Isivente ! Je souhaite commander la Poêle Titane Pur Forgée 30 cm (+ Couvercle verre & Spatule Inox) à 19 900 FCFA (paiement à la livraison)."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                recordInteraction();
                trackAddToCart({
                  content_name: selectedBundle.name,
                  content_ids: [slug],
                  value: selectedBundle.price,
                  currency: "XOF",
                });
              }}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-[#25D366] hover:bg-[#1fb855] text-white font-extrabold text-base shadow-lg shadow-[#25D366]/30 transition-all active:scale-[0.98]"
            >
              <MessageCircle className="w-5 h-5 stroke-[2.25] fill-white/15" />
              <span>Commander sur WhatsApp (1 clic)</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </a>
            <p className="text-[11px] font-medium text-slate-600">
              Réponse rapide · Paiement en espèces uniquement après vérification
            </p>
          </div>
        </section>

        {/* 8. MIROIR D'IDENTIFICATION */}
        <section className="space-y-5 pt-6 border-t border-black/[0.08]">
          <div className="text-center space-y-1.5 max-w-xl mx-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-[#171717]">
              Pourquoi remplacer vos vieilles poêles dès aujourd&apos;hui ?
            </h2>
            <p className="text-xs sm:text-sm text-[#525252]">
              Une seule poêle durable remplace 5 poêles jetables en téflon et protège la santé de votre famille.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-4 rounded-2xl bg-[#fef2f2]/60 border border-[#C81E1E]/15 flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 stroke-[2] text-[#C81E1E] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-[#171717]">Zéro revêtement noir qui se décolle</div>
                <p className="text-xs text-[#525252] leading-relaxed">
                  Aucun produit chimique ni téflon : vous cuisinez sainement pour vos enfants, même à feu vif.
                </p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#fef2f2]/60 border border-[#C81E1E]/15 flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 stroke-[2] text-[#C81E1E] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-[#171717]">Omelettes, poissons &amp; viandes dorés sans coller</div>
                <p className="text-xs text-[#525252] leading-relaxed">
                  La micro-texture forgée répartit la chaleur uniformément pour un effet antiadhésif naturel.
                </p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#fef2f2]/60 border border-[#C81E1E]/15 flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 stroke-[2] text-[#C81E1E] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-[#171717]">Résiste aux spatules &amp; cuillères en métal</div>
                <p className="text-xs text-[#525252] leading-relaxed">
                  Plus besoin de stresser si quelqu&apos;un utilise une cuillère métallique : la surface forgée ne se raye pas.
                </p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#fef2f2]/60 border border-[#C81E1E]/15 flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 stroke-[2] text-[#C81E1E] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div className="text-sm font-semibold text-[#171717]">Format familial 30 cm + couvercle verre inclus</div>
                <p className="text-xs text-[#525252] leading-relaxed">
                  Assez grande pour cuisiner pour toute la maison, avec couvercle transparent et spatule inox offerts.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 9. GRILLE DES 4 BÉNÉFICES MAJEURS */}
        <section className="space-y-6 pt-6 border-t border-black/[0.08]">
          <div className="text-center space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-bold text-[#171717]">
              Conçue pour durer des années dans votre cuisine
            </h2>
            <p className="text-xs sm:text-sm text-[#525252]">
              Performance professionnelle, zéro produit toxique et compatibilité totale
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#fafafa] border border-black/[0.08] space-y-2">
              <ShieldCheck className="w-5 h-5 stroke-[1.75] text-[#C81E1E]" />
              <h3 className="font-semibold text-sm text-[#171717]">100 % sans revêtement toxique</h3>
              <p className="text-xs text-[#525252] leading-relaxed">
                Surface métallique pure en titane/acier inoxydable forgé : zéro PFOA, zéro particule chimique dans vos plats.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#fafafa] border border-black/[0.08] space-y-2">
              <Flame className="w-5 h-5 stroke-[1.75] text-[#C81E1E]" />
              <h3 className="font-semibold text-sm text-[#171717]">Compatible tous feux &amp; four</h3>
              <p className="text-xs text-[#525252] leading-relaxed">
                Gaz, électrique, vitrocéramique, induction et four haute température : un seul ustensile pour toutes vos cuissons.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#fafafa] border border-black/[0.08] space-y-2">
              <Utensils className="w-5 h-5 stroke-[1.75] text-[#C81E1E]" />
              <h3 className="font-semibold text-sm text-[#171717]">Compatible ustensiles métalliques</h3>
              <p className="text-xs text-[#525252] leading-relaxed">
                Saisissez vos viandes, retournez vos poissons avec la spatule inox incluse sans jamais abîmer le fond.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#fafafa] border border-black/[0.08] space-y-2">
              <Droplets className="w-5 h-5 stroke-[1.75] text-[#C81E1E]" />
              <h3 className="font-semibold text-sm text-[#171717]">Nettoyage express en un geste</h3>
              <p className="text-xs text-[#525252] leading-relaxed">
                Un simple passage d&apos;éponge à l&apos;eau tiède suffit pour la retrouver comme neuve après chaque repas.
              </p>
            </div>
          </div>
        </section>

        {/* 10. INFOGRAPHIES PRODUIT (6 AVANTAGES + GROS PLAN SURFACE FORGÉE) */}
        <section className="space-y-6 pt-6 border-t border-black/[0.08]">
          <div className="text-center space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#171717]">
              Polyvalence totale &amp; finition forgée haute résistance
            </h2>
            <p className="text-xs sm:text-sm text-[#525252]">
              Du petit-déjeuner au dîner familial : œufs, viandes grillées, poissons et légumes sautés
            </p>
          </div>
          <div className="max-w-2xl mx-auto rounded-2xl overflow-hidden border border-black/[0.08] bg-[#faf8fc]">
            <img
              src="/images/poele-titane/detail-6-avantages.jpg"
              alt="Les 6 avantages de la poêle sans revêtement : cuisine saine, nettoyage facile, tous feux, haute température"
              loading="lazy"
              className="w-full h-auto object-contain"
            />
          </div>
          <div className="max-w-xl mx-auto rounded-2xl overflow-hidden border border-black/[0.08] bg-[#faf8fc]">
            <img
              src="/images/poele-titane/detail-surface.jpg"
              alt="Gros plan sur la surface forgée en acier inoxydable et titane sans revêtement nocif"
              loading="lazy"
              className="w-full h-auto object-contain"
            />
          </div>
        </section>

        {/* 11. COMPARATIF CLASSIQUE VS ISIVENTE */}
        <section className="space-y-5 pt-6 border-t border-black/[0.08]">
          <h2 className="text-xl sm:text-2xl font-bold text-center text-[#171717]">
            Poêle téflon ordinaire vs Poêle Titane Pur 30 cm™
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 rounded-2xl bg-[#fafafa] border border-black/[0.08] space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#737373]">
                Poêles revêtement classique
              </div>
              <ul className="space-y-2 text-xs text-[#525252]">
                <li>• Le revêtement noir s&apos;écaille dans la nourriture après quelques mois</li>
                <li>• Rayée dès le premier coup de cuillère en métal</li>
                <li>• À racheter 2 à 3 fois par an (plus cher à la longue)</li>
              </ul>
            </div>
            <div className="p-5 rounded-2xl bg-[#fef2f2]/60 border border-[#C81E1E]/25 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-[#C81E1E]">
                Poêle Titane Pur 30 cm™ (19 900 F)
              </div>
              <ul className="space-y-2 text-xs text-[#171717] font-medium">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" />
                  <span>Surface forgée 100 % sans revêtement toxique, conçue pour durer</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" />
                  <span>Grand format 30 cm + couvercle verre + spatule inox inclus</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#15803d] shrink-0 mt-0.5" />
                  <span>Vérification complète devant le livreur avant de payer</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 12. BANNIÈRE PROMO & RAPPEL PRIX */}
        <section className="rounded-2xl bg-[#14281D] text-white p-6 sm:p-8 text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300">
            <Clock className="w-3.5 h-3.5" />
            <span>Stock disponible à Cotonou · Livraison express 24h</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold">
            Coffret Poêle Titane 30 cm + Couvercle Verre + Spatule à 19 900 FCFA
          </h2>
          <p className="text-xs sm:text-sm text-white/80 max-w-lg mx-auto">
            Prix habituel <span className="line-through">32 000 F</span> — vous économisez 12 100 F et vous ne payez qu&apos;à la livraison après vérification devant le livreur.
          </p>
          <button
            type="button"
            onClick={scrollToOrder}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#E8643C] hover:bg-[#d6552f] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            <span>Commander ma Poêle Titane (19 900 F)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        {/* 13. AVIS CLIENTS VÉRIFIÉS */}
        <section id="avis" className="space-y-6 pt-6 border-t border-black/[0.08]">
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center gap-1 text-amber-500 justify-center">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
              <span className="ml-1.5 text-sm font-bold text-[#171717]">4,9 / 5</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#171717]">
              Avis clientes vérifiées au Bénin
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {REVIEWS.map((rev) => (
              <div
                key={rev.name}
                className="p-5 rounded-2xl bg-[#fafafa] border border-black/[0.08] flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  <h3 className="font-semibold text-sm text-[#171717]">{rev.title}</h3>
                  <p className="text-xs text-[#525252] leading-relaxed">{rev.comment}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-black/[0.06] text-[11px] text-[#737373]">
                  <span className="font-semibold text-[#171717]">{rev.name}</span>
                  <span className="inline-flex items-center gap-1 text-[#15803d]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {rev.city}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 14. FAQ INTERACTIVE */}
        <section className="space-y-5 pt-6 border-t border-black/[0.08] max-w-2xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold text-center text-[#171717]">
            Questions fréquentes
          </h2>
          <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
            {FAQS.map((item, idx) => (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full py-4 text-left flex items-center justify-between gap-4 text-sm font-semibold text-[#171717] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#737373] shrink-0 transition-transform ${
                      openFaq === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <p className="pb-4 text-xs sm:text-sm text-[#525252] leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* 15. FOOTER OFFICIEL */}
      <footer className="mt-16 border-t border-black/[0.08] py-8 px-4 text-center text-xs text-[#737373] space-y-2">
        <div className="inline-flex items-center gap-1.5 font-semibold text-[#171717]">
          <Award className="w-4 h-4 text-[#14281D]" />
          <span>ISIVENTE — Boutique Officielle Bénin</span>
        </div>
        <p>Livraison express 24h Cotonou, Abomey-Calavi, Porto-Novo et expéditions partout au Bénin.</p>
      </footer>

      {/* 16. BARRE MOBILE STICKY CTA */}
      <StickyMobileCtaBar
        price={19900}
        targetSectionId="commander"
        accentColor="#C81E1E"
        buttonText="Commander"
        whatsappMessage="Bonjour Isivente ! Je suis intéressé(e) par la Poêle Titane Pur Forgée 30 cm (+ Couvercle verre & Spatule) à 19 900 FCFA."
      />

      {/* 17. POP-UP D'ABANDON INTELLIGENT (PILIER 7) */}
      <ExitIntentModal slug={slug} />
    </div>
  );
}
