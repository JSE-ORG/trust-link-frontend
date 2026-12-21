import { MapPin, ShieldCheck, Star } from "lucide-react";
import Link from "next/link";

import OptimizedImage from "@/components/ui/OptimizedImage";
import { Skeleton } from "@/components/ui/Skeleton";

interface FeaturedArtist {
  id: string;
  name: string;
  address: string;
  rating: number;
  reviewsCount: number;
  verificationLevel: string;
  location: string;
  totalTransactions: number;
  imageUrl: string;
  category: string;
}

const FEATURED_ARTISTS: FeaturedArtist[] = [
  {
    id: "vendor-1",
    name: "Premium Electronics Co.",
    address: "GBAM5V6X2J7E3...K4L9M2N8P1",
    rating: 4.8,
    reviewsCount: 124,
    verificationLevel: "Gold",
    location: "New York, USA",
    totalTransactions: 342,
    imageUrl: "/images/vendors/electronics.jpg",
    category: "Electronics",
  },
  {
    id: "vendor-2",
    name: "Artisan Crafts Studio",
    address: "GCXQ3R8T9Y5A...B7K2M4N6P3",
    rating: 4.9,
    reviewsCount: 89,
    verificationLevel: "Gold",
    location: "Berlin, Germany",
    totalTransactions: 215,
    imageUrl: "/images/vendors/crafts.jpg",
    category: "Handmade Crafts",
  },
  {
    id: "vendor-3",
    name: "Digital Assets Hub",
    address: "GAW7K2X4M6N9...P1R3T5V8Y2",
    rating: 4.7,
    reviewsCount: 203,
    verificationLevel: "Silver",
    location: "Tokyo, Japan",
    totalTransactions: 567,
    imageUrl: "/images/vendors/digital.jpg",
    category: "Digital Goods",
  },
  {
    id: "vendor-4",
    name: "Luxury Timepieces",
    address: "GD8K1M4N7P2...R5T8V1X4Y7",
    rating: 4.6,
    reviewsCount: 67,
    verificationLevel: "Gold",
    location: "Zurich, Switzerland",
    totalTransactions: 178,
    imageUrl: "/images/vendors/watches.jpg",
    category: "Luxury Goods",
  },
];

export interface FeaturedArtistSectionProps {
  /** Renders matching card skeletons while featured vendor data is loading. */
  loading?: boolean;
}

/** Renders a 4-card skeleton grid matching FeaturedArtistSection dimensions to avoid CLS. */
export function FeaturedArtistSectionSkeleton() {
  return (
    <div
      className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
      aria-busy="true"
      aria-label="Loading featured artists"
    >
      {[...Array(4)].map((_, index) => (
        <div
          key={index}
          data-testid="featured-artist-skeleton"
          className="rounded-2xl border border-[var(--border)] bg-white p-6 shadow-sm"
        >
          <div className="flex flex-col items-center text-center">
            <Skeleton className="w-20 h-20 flex-shrink-0 rounded-full mb-4" />
            <Skeleton className="h-6 w-36 mb-1" />
            <Skeleton className="h-3 w-24 mb-2" />
            <Skeleton className="h-4 w-20 mb-3" />
            <Skeleton className="h-3.5 w-24 mb-1" />
            <Skeleton className="h-3.5 w-28" />
            <div className="mt-4 pt-4 border-t border-[var(--border)] w-full flex justify-center">
              <Skeleton className="h-4 w-24" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Server component — no client-side interactivity needed.
 * Being a server component means its JS is never sent to the browser,
 * improving TBT and performance score.
 *
 * CLS notes:
 * - Avatar containers have explicit w-20 h-20 (80×80px) with flex-shrink-0,
 *   so the surrounding card layout is fully reserved before images arrive.
 * - OptimizedImage receives matching width/height so Next.js can compute the
 *   correct intrinsic aspect-ratio and include it in the <img> element.
 * - The first card's image uses priority=true (eager + preload) because it is
 *   likely in-viewport on load and contributes to LCP.
 */
export default function FeaturedArtistSection({
  loading = false,
}: FeaturedArtistSectionProps = {}) {
  return (
    <section className="py-20 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-[var(--foreground)] mb-4">
            Featured Artists
          </h2>
          <p className="text-lg text-[var(--muted)] max-w-2xl">
            Top-rated vendors trusted by our community for secure transactions
          </p>
        </div>

        {loading ? (
          <FeaturedArtistSectionSkeleton />
        ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURED_ARTISTS.map((artist, index) => (
            <Link
              key={artist.id}
              href={`/vendor/${artist.address}`}
              className="group rounded-2xl border border-[var(--border)] bg-white p-6 shadow-sm hover:shadow-md transition-all hover:-translate-y-1"
            >
              <div className="flex flex-col items-center text-center">
                {/*
                  CLS fix: explicit w-20 h-20 (80×80 CSS px) with flex-shrink-0
                  means the card never changes height once images load.
                  aspect-ratio:1/1 (square) is set so the browser can reserve
                  the correct space even before the img intrinsic size is known.
                */}
                <div
                  className="w-20 h-20 flex-shrink-0 aspect-square rounded-full bg-[var(--muted-bg)] overflow-hidden mb-4 ring-2 ring-[var(--border)] group-hover:ring-[var(--accent)] transition-all"
                >
                  <OptimizedImage
                    src={artist.imageUrl}
                    alt={`${artist.name} avatar`}
                    width={80}
                    height={80}
                    className="w-full h-full object-cover"
                    sizes="80px"
                    /*
                      These avatars live under /images/vendors, which is not in public/
                      yet. Through the image optimizer every request for one logs a
                      "not a valid image" error on the server (50 of them in one E2E
                      run) and answers 400. Serving
                      the path directly keeps that noise out of the optimizer.
                    */
                    unoptimized
                    /*
                      First card is above-the-fold on all common viewports —
                      mark as priority so Next.js generates a <link rel="preload">
                      for it, which directly reduces LCP for this section.
                    */
                    priority={index === 0}
                    loading={index === 0 ? "eager" : "lazy"}
                  />
                </div>
                <h3 className="text-lg font-semibold text-[var(--foreground)] mb-1">
                  {artist.name}
                </h3>
                <span className="text-xs font-medium text-[var(--muted)] uppercase tracking-wide mb-2">
                  {artist.category}
                </span>
                <div className="flex items-center gap-1 mb-3">
                  <Star
                    className="h-4 w-4 fill-yellow-400 text-yellow-400"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-medium text-[var(--foreground)]">
                    {artist.rating}
                  </span>
                  <span className="text-sm text-[var(--muted)]">
                    ({artist.reviewsCount})
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-500 mb-1">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{artist.verificationLevel} Verified</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-[var(--muted)]">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{artist.location}</span>
                </div>
                <div className="mt-4 pt-4 border-t border-[var(--border)] w-full">
                  <span className="text-sm text-[var(--muted)]">
                    <span className="font-semibold text-[var(--foreground)]">
                      {artist.totalTransactions}
                    </span>{" "}
                    transactions
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}
