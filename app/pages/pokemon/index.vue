<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const initialQuery = typeof route.query.q === 'string' ? route.query.q : ''
const initialTypes = typeof route.query.types === 'string'
  ? route.query.types.split(',').filter(Boolean)
  : []

const {
  data: pokemons,
  error,
  loadingMore,
  loadMoreError,
  hasMore,
  loadMore,
  searchResults,
  searching,
  searchError,
  isSearching,
  search,
  resetSearch
} = await usePokemonList({
  limit: 100,
  offset: 0
})

if (initialQuery || initialTypes.length > 0) {
  onMounted(() => {
    search({
      query: initialQuery,
      types: initialTypes
    })
  })
}

async function onSearch(filters: { query: string, types: string[] }) {
  await router.replace({
    query: {
      ...(filters.query ? { q: filters.query } : {}),
      ...(filters.types.length > 0 ? { types: filters.types.join(',') } : {})
    }
  })

  await search(filters)
}

async function onReset() {
  await router.replace({ query: {} })
  resetSearch()
}
</script>

<template>
  <main>
    <PokemonSearch
      :loading="searching"
      :initial-query="initialQuery"
      :initial-types="initialTypes"
      @search="onSearch"
      @reset="onReset"
    />

    <p v-if="error">
      Failed to load Pokémon data
    </p>
    <p
      v-else-if="searchError"
      class="p-4 text-sm text-error"
    >
      Pokémon search failed
    </p>
    <PokemonTable
      v-else
      :pokemons="isSearching ? searchResults : (pokemons ?? [])"
    />

    <footer
      v-if="!error && !isSearching"
      class="flex flex-col items-center gap-4 py-10"
    >
      <p
        v-if="loadMoreError"
        class="text-sm text-error"
      >
        Failed to load more Pokémon
      </p>
      <UButton
        v-if="hasMore"
        label="Load more Pokémon"
        trailing-icon="i-lucide-chevron-down"
        color="neutral"
        variant="solid"
        size="lg"
        class="pokemon-load-more-button min-w-56 justify-center"
        :loading="loadingMore"
        :disabled="loadingMore"
        @click="loadMore"
      />
      <p
        v-else
        class="text-sm text-muted"
      >
        All Pokémon are displayed
      </p>
    </footer>
    <footer
      v-else-if="isSearching && !searchError"
      class="py-8 text-center text-sm text-muted"
    >
      Found {{ searchResults.length }} Pokémon
    </footer>
  </main>
</template>
