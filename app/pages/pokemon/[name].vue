<script setup lang="ts">
import type { StepperItem } from '@nuxt/ui'

type PokemonType = {
  type: {
    name: string
  }
}

type PokemonResponse = {
  id: number
  name: string
  height: number
  weight: number
  base_experience: number | null
  sprites: {
    other: {
      'official-artwork': {
        front_default: string | null
      }
    }
    front_default: string | null
  }
  types: PokemonType[]
  species: {
    url: string
  }
}

type SpeciesResponse = {
  evolution_chain: {
    url: string
  }
}

type EvolutionLink = {
  species: {
    name: string
  }
  evolves_to: EvolutionLink[]
}

type EvolutionChainResponse = {
  chain: EvolutionLink
}

type EvolutionPokemon = {
  id: number
  name: string
  image: string
  types: string[]
}

const route = useRoute()
const config = useRuntimeConfig()
const name = String(route.params.name)
const activeEvolution = ref(name)

const { data, error } = await useAsyncData(`pokemon-detail-${name}`, async () => {
  const pokemon = await $fetch<PokemonResponse>(`/pokemon/${name}`, {
    baseURL: config.public.pokeapiUrl
  })
  const species = await $fetch<SpeciesResponse>(pokemon.species.url)
  const evolutionChain = await $fetch<EvolutionChainResponse>(species.evolution_chain.url)

  const evolutionNames: string[] = []

  function collectEvolutionNames(evolution: EvolutionLink) {
    if (!evolutionNames.includes(evolution.species.name)) {
      evolutionNames.push(evolution.species.name)
    }

    evolution.evolves_to.forEach(collectEvolutionNames)
  }

  collectEvolutionNames(evolutionChain.chain)

  const evolutions = await Promise.all(
    evolutionNames.map(async (evolutionName) => {
      const evolutionPokemon = await $fetch<PokemonResponse>(
        `/pokemon/${evolutionName}`,
        { baseURL: config.public.pokeapiUrl }
      )

      return {
        id: evolutionPokemon.id,
        name: evolutionPokemon.name,
        image:
          evolutionPokemon.sprites.other['official-artwork'].front_default
          ?? evolutionPokemon.sprites.front_default
          ?? '',
        types: evolutionPokemon.types.map(({ type }) => type.name)
      } satisfies EvolutionPokemon
    })
  )

  return {
    pokemon: {
      id: pokemon.id,
      name: pokemon.name,
      height: pokemon.height,
      weight: pokemon.weight,
      baseExperience: pokemon.base_experience,
      image:
        pokemon.sprites.other['official-artwork'].front_default
        ?? pokemon.sprites.front_default
        ?? '',
      pixelImage: pokemon.sprites.front_default ?? '',
      types: pokemon.types.map(({ type }) => type.name)
    },
    evolutions
  }
})

const evolutionItems = computed<StepperItem[]>(() =>
  (data.value?.evolutions ?? []).map(evolution => ({
    value: evolution.name,
    title: evolution.name,
    description: `#${String(evolution.id).padStart(4, '0')}`,
    icon: 'i-lucide-circle'
  }))
)

const evolutionByName = computed(() =>
  new Map((data.value?.evolutions ?? []).map(evolution => [evolution.name, evolution]))
)

const typeColors: Record<string, string> = {
  normal: '#a8a77a',
  fire: '#ee8130',
  water: '#6390f0',
  electric: '#f7d02c',
  grass: '#7ac74c',
  ice: '#96d9d6',
  fighting: '#c22e28',
  poison: '#a33ea1',
  ground: '#e2bf65',
  flying: '#a98ff3',
  psychic: '#f95587',
  bug: '#a6b91a',
  rock: '#b6a136',
  ghost: '#735797',
  dragon: '#6f35fc',
  dark: '#705746',
  steel: '#b7b7ce',
  fairy: '#d685ad'
}

const detailCardStyle = computed(() => {
  const types = data.value?.pokemon.types ?? []
  const firstType = types[0] ?? ''
  const secondType = types[1] ?? firstType
  const firstColor = typeColors[firstType] ?? '#64748b'
  const secondColor = typeColors[secondType] ?? firstColor

  return {
    background: `radial-gradient(circle at 20% 50%, color-mix(in srgb, ${firstColor} 32%, transparent), transparent 58%), radial-gradient(circle at 85% 50%, color-mix(in srgb, ${secondColor} 28%, transparent), transparent 62%), linear-gradient(90deg, color-mix(in srgb, ${firstColor} 18%, transparent) 0 50%, color-mix(in srgb, ${secondColor} 18%, transparent) 50% 100%)`,
    borderColor: `color-mix(in srgb, ${firstColor} 45%, ${secondColor} 45%)`
  }
})

const dividerStyle = computed(() => {
  const types = data.value?.pokemon.types ?? []
  const firstColor = typeColors[types[0] ?? ''] ?? '#64748b'
  const secondColor = typeColors[types[1] ?? types[0] ?? ''] ?? firstColor

  return {
    background: `linear-gradient(90deg, color-mix(in srgb, ${firstColor} 75%, transparent), color-mix(in srgb, ${secondColor} 75%, transparent))`,
    clipPath: 'polygon(0 0, 100% 0, 38% 12%, 100% 25%, 30% 40%, 100% 55%, 34% 70%, 100% 85%, 0 100%, 54% 85%, 0 70%, 58% 55%, 0 40%, 63% 25%, 0 12%)'
  }
})
</script>

<template>
  <main class="mx-auto flex max-w-5xl flex-col gap-8 p-6">
    <p
      v-if="error"
      class="text-error"
    >
      Pokémon not found
    </p>

    <template v-else-if="data">
      <header
        class="relative min-h-72 overflow-hidden rounded-2xl border p-6 sm:min-h-80 sm:p-8"
        :style="detailCardStyle"
      >
        <div
          class="pointer-events-none absolute inset-y-0 left-1/2 z-10 w-24 -translate-x-1/2"
          :style="dividerStyle"
        />
        <img
          v-if="data.pokemon.pixelImage"
          :src="data.pokemon.pixelImage"
          :alt="`${data.pokemon.name} pixel sprite`"
          class="pointer-events-none absolute -right-12 top-1/2 z-0 size-[30rem] -translate-y-1/2 object-contain opacity-25 [image-rendering:pixelated] sm:-right-20 sm:size-[38rem]"
        >
        <div class="relative z-20 flex h-full flex-col items-center gap-6 sm:flex-row sm:gap-10">
          <img
            :src="data.pokemon.image"
            :alt="data.pokemon.name"
            class="size-48 object-contain sm:size-56"
          >
          <div class="flex flex-col gap-3">
            <p class="text-muted">
              #{{ String(data.pokemon.id).padStart(4, '0') }}
            </p>
            <h1 class="text-3xl font-bold capitalize sm:text-4xl">
              {{ data.pokemon.name }}
            </h1>
            <div class="flex flex-wrap gap-2">
              <PokemonTypeBadge
                v-for="type in data.pokemon.types"
                :key="type"
                :type="type"
              />
            </div>
          </div>
        </div>
      </header>

      <section class="grid gap-4 sm:grid-cols-3">
        <UCard>
          <p class="text-muted">
            Height
          </p>
          <p class="text-xl">
            {{ (data.pokemon.height / 10).toFixed(1) }} m
          </p>
        </UCard>
        <UCard>
          <p class="text-muted">
            Weight
          </p>
          <p class="text-xl">
            {{ (data.pokemon.weight / 10).toFixed(1) }} kg
          </p>
        </UCard>
        <UCard>
          <p class="text-muted">
            Base experience
          </p>
          <p class="text-xl">
            {{ data.pokemon.baseExperience ?? '-' }}
          </p>
        </UCard>
      </section>

      <section
        v-if="evolutionItems.length > 0"
        class="flex flex-col gap-4"
      >
        <h2 class="text-2xl font-bold">
          Evolution
        </h2>
        <UStepper
          v-model="activeEvolution"
          :items="evolutionItems"
          color="primary"
          size="lg"
          class="w-full"
        >
          <template #content="{ item }">
            <div
              v-if="item?.value && evolutionByName.get(String(item.value))"
              class="flex flex-col items-center gap-3 py-6"
            >
              <img
                :src="evolutionByName.get(String(item.value))?.image"
                :alt="String(item.value)"
                class="size-40 object-contain"
              >
              <div class="flex gap-2">
                <PokemonTypeBadge
                  v-for="type in evolutionByName.get(String(item.value))?.types"
                  :key="type"
                  :type="type"
                />
              </div>
            </div>
          </template>
        </UStepper>
      </section>
    </template>
  </main>
</template>
