import Image from "next/image";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden flex-1">
        <div className="absolute inset-0 -z-10">
          <Image
            src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1600&auto=format&fit=crop"
            alt="Mountain landscape"
            fill
            className="object-cover opacity-40"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b1021]/40 via-[#0b1021]/70 to-[#0b1021]" />
        </div>

        {/* Top navigation buttons inside hero */}
        <div className="flex justify-between items-center px-6 pt-8 max-w-6xl mx-auto">
          <a href="/admin" className="btn-outline text-sm">
            Admin
          </a>

          <div className="flex gap-4">
            <a href="/auth/sign-up" className="btn-primary text-sm">
              Sign Up
            </a>
            <a href="/auth/login" className="btn-outline text-sm">
              Login
            </a>
          </div>
        </div>

        {/* Hero content */}
        <div className="max-w-6xl mx-auto px-6 py-32 sm:py-40 text-center">
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-tight">
            Craft unforgettable journeys with{" "}
            <span className="text-sky-300">Wander</span>
            <span className="text-violet-400">Wise</span>
          </h1>
          <p className="mt-4 text-lg text-white/80 max-w-2xl mx-auto">
            Plan trips with vibrant itineraries. Mix flights, hotels, and
            adrenaline-packed activities — save to wishlist and checkout when
            you’re ready.
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-6xl mx-auto px-6 py-14 grid gap-6 sm:grid-cols-3">
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-10 rounded-full bg-sky-400/20 border border-sky-400/30" />
            <h3 className="text-lg font-semibold">Plan with Ease</h3>
          </div>
          <p className="text-white/70 text-sm">
            Create trips, set dates, and build your itinerary with flights,
            stays, and activities.
          </p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-10 rounded-full bg-violet-400/20 border border-violet-400/30" />
            <h3 className="text-lg font-semibold">Wishlist & Cart</h3>
          </div>
          <p className="text-white/70 text-sm">
            Save ideas for later or move them to cart to checkout when it’s
            time.
          </p>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-10 rounded-full bg-emerald-400/20 border border-emerald-400/30" />
            <h3 className="text-lg font-semibold">Adventure Picks</h3>
          </div>
          <p className="text-white/70 text-sm">
            Go-karting, horse riding, paintball, zoo visits, parks, trekking,
            safari and more.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 border-t border-white/10 mt-auto">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-3 gap-4 text-sm text-white/80">
          <div>
            <span className="font-medium text-white">Email:</span>{" "}
            abc@gmail.com
          </div>
          <div>
            <span className="font-medium text-white">Address:</span> #1101 Tower,
            NYC
          </div>
          <div>
            <span className="font-medium text-white">Contact Number:</span>{" "}
            +XXX
          </div>
        </div>
      </footer>
    </div>
  );
}
