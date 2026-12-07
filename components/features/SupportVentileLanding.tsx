"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ShieldCheck,
  Truck,
  Star,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Award,
  MessageCircle,
} from "lucide-react";
import { saveNewOrder } from "@/lib/ordersStorage";
import { usePagePresence } from "@/hooks/usePagePresence";
import { markLeadConverted, saveOrUpdateLead } from "@/lib/leadsStorage";
import { useUTM } from "@/lib/utm";
import { detectBeninCity } from "@/lib/cityUtils";
import UmeiStyleOrderSection, { BundleOption } from "@/components/features/UmeiStyleOrderSection";
import StickyMobileCtaBar from "@/components/features/StickyMobileCtaBar";
import ExitIntentModal from "@/components/features/ExitIntentModal";
import { trackViewContent, trackAddToCart, trackInitiateCheckout } from "@/lib/metaPixel";

const BUNDLES: BundleOption[] = [
  {
    id: "solo",
    name: "Coffret Complet Support Ventilé PC Portable 6 Ventilateurs™",
    subtitle:
      "Refroidisseur 6 ventilateurs LED + inclinaison réglable 4 niveaux (7,64° à 21,6°) + câble d'alimentation USB + butées antidérapantes (jusqu'à 17,3\")",
    price: 24900,
    originalPrice: 40000,
    savings: 15100,
    quantity: 1,
    popular: true,
  },
];

// Règle stricte des 5 images ordonnées narrativement dans le carrousel Hero
const CAROUSEL_IMAGES = [
  {
    src: "/images/support-ventile/hero-support-ventile.jpg",
    alt: "Étudiez, créez et travaillez confortablement avec un PC plus frais et plus stable",
  },
  {
    src: "/images/support-ventile/support-pc-17pouces.jpg",
    alt: "Support ventilé pour ordinateur portable avec 6 ventilateurs et compatibilité jusqu'à 17,3 pouces",
  },
  {
    src: "/images/support-ventile/flux-air-6-ventilateurs.jpg",
    alt: "Refroidissement efficace grâce aux 6 ventilateurs puissants et à la meilleure circulation d'air",
  },
  {
    src: "/images/support-ventile/inclinaison-4-niveaux.jpg",
    alt: "Inclinaison réglable sur 4 niveaux d'angle (7,64° à 21,6°) pour une meilleure posture",
  },
  {
    src: "/images/support-ventile/anti-surchauffe-performance.jpg",
    alt: "Évite la surchauffe et garantit des performances plus stables et plus de confort",
  },
];

interface CustomerReview {
  name: string;
  location: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
}

const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    name: "Kévin H.",
    location: "Cotonou (Cadjèhoun)",
    rating: 5,
    date: "Achat vérifié",
    title: "Mon PC ne brûle plus sur mes cuisses et ne ralentit plus",
    comment:
      "Avec la chaleur à Cotonou, mon PC montait vite en température dès que j'ouvrais plusieurs logiciels. Avec les 6 ventilateurs, il reste frais même après 4 heures de travail, et l'inclinaison soulage vraiment la nuque.",
    verified: true,
  },
  {
    name: "Merveille A.",
    location: "Abomey-Calavi (Zogbadjè)",
    rating: 5,
    date: "Achat vérifié",
    title: "Indispensable pour mes cours en ligne et mes révisions",
    comment:
      "Je suis étudiante et je passe mes soirées sur mon 15,6 pouces. Le support est très stable, silencieux et le câble USB se branche directement sur le PC. Livraison le jour même à Calavi et testé avant paiement.",
    verified: true,
  },
  {
    name: "Yannick S.",
    location: "Cotonou (Akpakpa)",
    rating: 5,
    date: "Achat vérifié",
    title: "Supporte même mon gros PC portable 17 pouces sans bouger",
    comment:
      "La grille métallique est large et solide, les 4 niveaux de hauteur permettent de régler exactement à la hauteur des yeux. À 24 900 F, c'est beaucoup moins cher qu'une carte mère grillée par la surchauffe.",
    verified: true,
  },
  {
    name: "Ornella D.",
    location: "Porto-Novo (Ouando)",
    rating: 5,
    date: "Achat vérifié",
    title: "Livraison rapide et très bonne qualité de fabrication",
    comment:
      "J'ai testé les 6 ventilateurs sur mon ordinateur devant le livreur avant de payer. Très satisfaisante, léger pour mettre dans le sac à dos quand je vais au bureau.",
    verified: true,
  },
];

const FAQS_DATA = [
  {
    q: "Est-il compatible avec toutes les tailles d'ordinateurs portables ?",
    a: "Oui, il est conçu pour accueillir tous les ordinateurs portables de 11 à 17,3 pouces (HP, Dell, Lenovo, Asus, MacBook, Acer, MSI...), avec des butées rabattables à l'avant pour empêcher le PC de glisser.",
  },
  {
    q: "Comment s'alimente le refroidisseur ? Prend-il mon seul port USB ?",
    a: "Il se branche simplement sur un port USB de votre ordinateur avec le câble fourni (aucune prise secteur nécessaire) et intègre un port USB supplémentaire pour rebrancher votre souris ou clé USB.",
  },
  {
    q: "Les 6 ventilateurs font-ils beaucoup de bruit ?",
    a: "Non, ils sont conçus pour offrir un flux d'air puissant tout en restant discrets afin de vous laisser travailler, suivre vos cours ou passer vos appels vidéo sans gêne.",
  },
  {
    q: "Comment se passent la livraison et le paiement au Bénin ?",
    a: "La livraison est express (sous 24h à Cotonou, Abomey-Calavi et Porto-Novo). Vous branchez le support sur votre propre ordinateur portable pour tester les 6 ventilateurs et l'inclinaison devant le livreur, puis vous payez les 24 900 FCFA en espèces.",
  },
];

export default function SupportVentileLanding({
  slug = "support-ventile",
}: {
  slug?: string;
}) {
  const router = useRouter();
  const { recordInteraction } = usePagePresence(slug);
  const utm = useUTM();

  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [selectedBundle, setSelectedBundle] = useState<BundleOption>(BUNDLES[0]);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerPhone2, setCustomerPhone2] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const orderSectionRef = useRef<HTMLDivElement>(null);

  // Pilier 3 : Défilement automatique du carrousel avec pause au survol
  useEffect(() => {
    if (isHeroHovered) return;
    const interval = setInterval(() => {
      setActiveImgIndex((prev) => (prev + 1) % CAROUSEL_IMAGES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isHeroHovered]);

  // Pilier 9 : Capture silencieuse du prospect dès 8 chiffres
  useEffect(() => {
    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (cleanPhone.length >= 8) {
      const cityDetect = detectBeninCity(city, address, customerName);
      saveOrUpdateLead({
        customer_name: customerName,
        customer_phone: cleanPhone,
        customer_phone2: customerPhone2,
        city: cityDetect.detectedCity,
        address: address,
        product_slug: slug,
        product_title: "Support Ventilé Refroidisseur PC Portable 6 Ventilateurs™",
        bundle_name: selectedBundle.name,
        total_amount: selectedBundle.price,
      });
    }
  }, [customerPhone, customerName, customerPhone2, city, address, selectedBundle, slug]);

  // Pilier 6 : Pixel ViewContent
  useEffect(() => {
    trackViewContent({
      content_name: "Support Ventilé Refroidisseur PC Portable 6 Ventilateurs™",
      content_category: "Informatique & Bureautique",
      content_ids: [slug, "support-ventile-6fans"],
      value: selectedBundle.price,
      currency: "XOF",
    });
  }, [selectedBundle, slug]);

  const scrollToOrder = () => {
    recordInteraction();
    trackAddToCart({
      content_name: "Support Ventilé PC 6 Ventilateurs™",
      content_ids: [slug],
      value: selectedBundle.price,
      currency: "XOF",
    });
    if (orderSectionRef.current) {
      orderSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !address.trim()) {
      setOrderError("Veuillez renseigner votre nom, votre numéro et votre quartier.");
      return;
    }

    setIsSubmitting(true);
    setOrderError("");
    recordInteraction();

    const cityDetect = detectBeninCity(city, address, customerName);

    trackInitiateCheckout({
      content_name: selectedBundle.name,
      content_ids: [slug, selectedBundle.id || "solo"],
      value: selectedBundle.price,
      currency: "XOF",
      num_items: selectedBundle.quantity || 1,
    });

    try {
      const order = await saveNewOrder({
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_phone2: customerPhone2.trim() || undefined,
        city: cityDetect.detectedCity,
        address: address.trim(),
        product_title: "Support Ventilé Refroidisseur PC Portable 6 Ventilateurs™",
        product_slug: slug,
        bundle_name: selectedBundle.name,
        total_amount: selectedBundle.price,
        quantity: selectedBundle.quantity || 1,
        utm_source: utm?.utm_source || undefined,
        utm_medium: utm?.utm_medium || undefined,
        utm_campaign: utm?.utm_campaign || undefined,
      });

      markLeadConverted(customerPhone.trim(), slug);

      const successUrl = `/p/${slug}/success?order=${encodeURIComponent(
        order.order_number || ""
      )}&name=${encodeURIComponent(customerName.trim())}&phone=${encodeURIComponent(
        customerPhone.trim()
      )}&total=${selectedBundle.price}`;
      router.push(successUrl);
    } catch (err: any) {
      console.error("Erreur commande :", err);
      setOrderError(
        err.message || "Une erreur est survenue lors de l'enregistrement de votre commande."
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans antialiased selection:bg-blue-100 selection:text-blue-950">
      {/* ── 1. BANDEAU TOP BAR CLAIR ÉPURÉ ── */}
      <aside
        aria-label="Annonce livraison"
        className="bg-blue-50/90 border-b border-blue-200/70 py-2 px-3 text-center text-xs font-semibold text-blue-950 flex items-center justify-center gap-2"
      >
        <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        <span>
          Livraison Express 24h à Cotonou, Calavi & Porto-Novo •{" "}
          <strong>Paiement en espèces après test sur votre PC</strong>
        </span>
      </aside>

      {/* ── 2. HEADER NAVIGATION FOND CLAIR ── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-black tracking-tight text-slate-950 uppercase">
              ISI<span className="text-blue-700">VENTE</span>
            </span>
            <span className="hidden sm:inline-block text-[11px] font-semibold text-slate-500 border-l border-slate-200 pl-2">
              Confort & Performance PC
            </span>
          </div>

          <button
            onClick={scrollToOrder}
            className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-full shadow-sm hover:shadow transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
          >
            <span>Commander</span>
            <span className="opacity-90 font-normal">
              ({selectedBundle.price.toLocaleString("fr-FR")} F)
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* ── 3. CONTENEUR PRINCIPAL ── */}
      <main className="max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-8 sm:space-y-12">
        {/* ── 4. EN-TÊTE TITRE & ACCROCHE ── */}
        <section className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200/80 text-blue-800 text-xs font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 text-blue-700 stroke-[1.75]" />
            <span>6 Ventilateurs Puissants • 4 Niveaux d&apos;Inclinaison • Jusqu&apos;à 17,3&quot;</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-950 leading-tight">
            Support Ventilé Refroidisseur PC Portable™
            <span className="block text-blue-700 text-xl sm:text-3xl mt-1">
              Stop à la Surchauffe et aux Lenteurs de Votre Ordinateur
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Étudiez, travaillez et créez pendant des heures sans faire chauffer votre PC grâce à ses{" "}
            <strong>6 ventilateurs haute circulation d&apos;air</strong> et son support ergonomique
            réglable sur 4 angles.
          </p>
        </section>

        {/* ── 5. CARROUSEL D'IMAGES AUTO-DÉFILANT (5 IMAGES MAX, PILIER 3 & 8) ── */}
        <section
          className="relative bg-white rounded-3xl p-2 sm:p-3 border border-slate-200/80 shadow-sm overflow-hidden"
          onMouseEnter={() => setIsHeroHovered(true)}
          onMouseLeave={() => setIsHeroHovered(false)}
        >
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-slate-50">
            <Image
              src={CAROUSEL_IMAGES[activeImgIndex].src}
              alt={CAROUSEL_IMAGES[activeImgIndex].alt}
              fill
              priority={activeImgIndex === 0}
              fetchPriority={activeImgIndex === 0 ? "high" : "auto"}
              sizes="(max-width: 768px) 100vw, 800px"
              className="object-cover transition-opacity duration-500"
            />

            <button
              onClick={() =>
                setActiveImgIndex((prev) => (prev === 0 ? CAROUSEL_IMAGES.length - 1 : prev - 1))
              }
              aria-label="Image précédente"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setActiveImgIndex((prev) => (prev + 1) % CAROUSEL_IMAGES.length)}
              aria-label="Image suivante"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-800 flex items-center justify-center shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 backdrop-blur-xs">
              {CAROUSEL_IMAGES.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImgIndex(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === activeImgIndex ? "w-5 bg-white" : "w-1.5 bg-white/50"
                  }`}
                  aria-label={`Aller à la vue ${i + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2 mt-2 pt-2 border-t border-slate-100">
            {CAROUSEL_IMAGES.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImgIndex(i)}
                className={`relative aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                  i === activeImgIndex
                    ? "border-blue-700 ring-2 ring-blue-700/20"
                    : "border-transparent opacity-65 hover:opacity-100"
                }`}
              >
                <Image src={img.src} alt="" fill loading="lazy" sizes="80px" className="object-cover" />
              </button>
            ))}
          </div>
        </section>

        {/* ── 6. TROIS BADGES DE RÉASSURANCE (PILIER 2) ── */}
        <section className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Truck className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-900">Livraison Express</div>
            <div className="text-[10px] text-slate-500">Sous 24h à Cotonou/Calavi</div>
          </div>

          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-900">Paiement Réception</div>
            <div className="text-[10px] text-slate-500">Testez sur votre PC</div>
          </div>

          <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200/80 shadow-2xs">
            <div className="w-8 h-8 mx-auto mb-1.5 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center">
              <Award className="w-4 h-4 stroke-[1.75]" />
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-slate-900">Universel 11&quot;-17,3&quot;</div>
            <div className="text-[10px] text-slate-500">6 ventilateurs • 4 angles</div>
          </div>
        </section>

        {/* ── 7. FORMULAIRE DE COMMANDE (COD) - IMMÉDIATEMENT APRÈS (PILIER 2) ── */}
        <div ref={orderSectionRef} id="commander" className="scroll-mt-20">
          {orderError && (
            <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium text-center">
              {orderError}
            </div>
          )}
          <UmeiStyleOrderSection
            productSlug={slug}
            productTitle="Support Ventilé Refroidisseur PC Portable 6 Ventilateurs™"
            productImage="/images/support-ventile/hero-support-ventile.jpg"
            bundles={BUNDLES}
            selectedBundle={selectedBundle}
            onSelectBundle={(b) => setSelectedBundle(b)}
            customerName={customerName}
            setCustomerName={setCustomerName}
            customerPhone={customerPhone}
            setCustomerPhone={setCustomerPhone}
            customerPhone2={customerPhone2}
            setCustomerPhone2={setCustomerPhone2}
            city={city}
            setCity={setCity}
            address={address}
            setAddress={setAddress}
            accentColor="#1D4ED8"
            onSubmit={handleOrderSubmit}
            isSubmitting={isSubmitting}
          />
          <div className="mt-3 text-center space-y-1.5">
            <p className="text-[11px] font-medium text-slate-500">
              Vous préférez commander ou poser une question directement ?
            </p>
            <a
              href={`https://wa.me/2290192901817?text=${encodeURIComponent(
                "Bonjour Isivente ! Je souhaite commander le Support Ventilé Refroidisseur PC Portable (6 ventilateurs, 4 niveaux) à 24 900 FCFA (paiement à la livraison)."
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
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#16A34A] hover:bg-[#15803d] text-white font-semibold text-sm shadow-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4 stroke-[2]" />
              <span>Commander par WhatsApp (1 clic)</span>
            </a>
          </div>
        </div>

        {/* ── 8. GRILLE DES 4 BÉNÉFICES MAJEURS ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-800 bg-blue-50 px-3 py-1 rounded-full border border-blue-200/60">
              Protection & Ergonomie
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Pourquoi Protéger Votre PC Avec Ce Support Ventilé
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
              La chaleur réduit la durée de vie de votre batterie et ralentit votre processeur.
              Gardez votre machine au frais même aux heures les plus chaudes.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-blue-50/40 border border-blue-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">
                  01
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  6 Ventilateurs Haute Circulation d&apos;Air
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Refroidit rapidement toute la base de votre ordinateur portable à travers sa grille
                métallique perforée pour éviter les surchauffes et coupures brutales.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50/40 border border-blue-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">
                  02
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Inclinaison Réglable sur 4 Niveaux
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Ajustez la hauteur selon 4 angles précis (7,64°, 14,5°, 19,1° ou 21,6°) pour
                améliorer votre posture et soulager votre nuque et vos poignets.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50/40 border border-blue-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">
                  03
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Compatible Jusqu&apos;à 17,3 Pouces
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Large plateau stable avec butées frontales antidérapantes adapté aux PC étudiants,
                bureautiques et PC gamers jusqu&apos;à 17,3 pouces.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-blue-50/40 border border-blue-200/50 space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 font-bold flex items-center justify-center text-xs">
                  04
                </div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Performances Stables & Batterie Préservée
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Un ordinateur bien ventilé reste fluide plus longtemps, préserve ses composants
                internes et prolonge l&apos;autonomie de sa batterie.
              </p>
            </div>
          </div>
        </section>

        {/* ── 10. BÉNÉFICES COMPARATIFS ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              PC Posé à Plat vs Support Ventilé 6 Ventilateurs™
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Voyez la différence sur la température, le confort et la durée de vie de votre
              ordinateur.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-2 sm:px-4 font-semibold">Critère</th>
                  <th className="py-3 px-2 sm:px-4 font-bold text-blue-800 bg-blue-50/70 rounded-t-xl">
                    Support 6 Ventilateurs™
                  </th>
                  <th className="py-3 px-2 sm:px-4 font-semibold text-slate-400">
                    PC Posé à Plat / sur Lit
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Refroidissement</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-blue-50/40">
                    6 ventilateurs puissants en continu
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Aérations bloquées, surchauffe rapide
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Posture & confort</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-blue-50/40">
                    4 niveaux d&apos;inclinaison réglables
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Tête penchée, douleurs nuque/dos
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Stabilité</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-blue-50/40">
                    Plateau large jusqu&apos;à 17,3&quot; avec butées
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Surface instable ou poussiéreuse
                  </td>
                </tr>
                <tr>
                  <td className="py-3 px-2 sm:px-4 font-medium text-slate-900">Coût vs réparation</td>
                  <td className="py-3 px-2 sm:px-4 font-bold text-emerald-700 bg-blue-50/40">
                    24 900 FCFA (prévention durable)
                  </td>
                  <td className="py-3 px-2 sm:px-4 text-slate-500">
                    Risque de panne carte mère coûteuse
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* ── 11. BANNIÈRE PROMOTIONNELLE & RAPPEL PRIX ── */}
        <section className="bg-gradient-to-br from-blue-700 to-slate-900 rounded-3xl p-6 sm:p-10 text-white text-center space-y-5 shadow-lg">
          <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-blue-100 text-xs font-bold uppercase tracking-wider backdrop-blur-xs">
            Offre Spéciale Étudiants & Travailleurs au Bénin
          </span>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Offrez à Votre Ordinateur un Refroidissement Pro et Durable
          </h2>

          <p className="text-sm sm:text-base text-slate-200 max-w-xl mx-auto leading-relaxed">
            Support ventilé 6 ventilateurs réglable sur 4 niveaux (compatible jusqu&apos;à 17,3&quot;)
            pour seulement <strong>24 900 FCFA</strong>.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <div className="text-2xl sm:text-3xl font-black text-sky-300">
              24 900 FCFA{" "}
              <span className="text-sm font-normal text-white/60 line-through">
                40 000 FCFA
              </span>
            </div>

            <button
              onClick={scrollToOrder}
              className="w-full sm:w-auto px-8 py-3.5 bg-white text-blue-800 hover:bg-blue-50 text-sm font-extrabold rounded-2xl shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Commander Maintenant</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="text-[11px] text-slate-300 pt-1">
            Paiement en espèces à la livraison • Test de fonctionnement sur votre PC devant le livreur
          </div>
        </section>

        {/* ── 12. AVIS CLIENTS VÉRIFIÉS ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-1 text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">
              Avis de Nos Clients au Bénin (4.9 / 5)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Retours authentiques d&apos;étudiants et professionnels livrés à Cotonou, Calavi et
              Porto-Novo.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CUSTOMER_REVIEWS.map((rev, i) => (
              <div
                key={i}
                className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/60 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{rev.name}</div>
                    <div className="text-[11px] text-slate-500">{rev.location}</div>
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> {rev.date}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-amber-400">
                  {[...Array(rev.rating)].map((_, j) => (
                    <Star key={j} className="w-3 h-3 fill-amber-400" />
                  ))}
                </div>
                <div className="text-xs font-bold text-slate-900">{rev.title}</div>
                <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── 13. FAQ INTERACTIVE ── */}
        <section className="bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-950">Questions Fréquentes</h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Tout ce que vous devez savoir avant de commander votre Support Ventilé PC™.
            </p>
          </div>

          <div className="space-y-3">
            {FAQS_DATA.map((faq, i) => {
              const isOpen = activeFaq === i;
              return (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200/70 overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : i)}
                    className="w-full p-4 text-left font-bold text-xs sm:text-sm text-slate-900 flex items-center justify-between gap-3 bg-white hover:bg-slate-50 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 transition-transform ${
                        isOpen ? "rotate-180 text-blue-700" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="p-4 pt-0 text-xs sm:text-sm text-slate-600 bg-white leading-relaxed border-t border-slate-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* ── 14. FOOTER OFFICIEL ── */}
      <footer className="mt-12 border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500 space-y-2">
        <div className="font-bold text-slate-900 uppercase tracking-wider">
          ISIVENTE BÉNIN • SERVICE CLIENT OFFICIEL
        </div>
        <p>© {new Date().getFullYear()} Isivente. Tous droits réservés.</p>
        <p className="text-[11px] text-slate-400">
          Livraison rapide & sécurisée à Cotonou, Abomey-Calavi, Porto-Novo et partout au Bénin.
        </p>
      </footer>

      {/* ── 15. BARRE MOBILE STICKY CTA ── */}
      <StickyMobileCtaBar
        price={selectedBundle.price}
        targetSectionId="commander"
        accentColor="#1D4ED8"
        buttonText="Commander"
      />

      {/* ── 16. FILET D'ABANDON WHATSAPP (PILIER 7) ── */}
      <ExitIntentModal slug={slug} />
    </div>
  );
}
