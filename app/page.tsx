"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { ProductCard } from "@/components/product-card"
import { CategoryFilter } from "@/components/category-filter"
import { mockProducts, categories } from "@/lib/mock-data"

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState("All Products")

  const filteredProducts =
    selectedCategory === "All Products"
      ? mockProducts
      : mockProducts.filter((product) => product.category === selectedCategory)

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">Discover Amazing Products</h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Shop our curated collection of premium products designed to enhance your lifestyle
          </p>
        </section>

        {/* Category Filter */}
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />

        {/* Products Grid */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-slate-900">{selectedCategory}</h2>
            <span className="text-slate-600">
              {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
