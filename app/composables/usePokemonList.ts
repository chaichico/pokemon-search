export type Pokemon = {
  id: number
  name: string
  image: string
  types: string[]
}

type PokemonListResponse = {
  results: NamedPokemon[]
}

type NamedPokemon = {
  name: string
  url: string
}

type PokemonTypeResponse = {
  pokemon: {
    pokemon: NamedPokemon
  }[]
}

type PokemonDetailResponse = {
  id: number
  sprites: {
    other: {
      'official-artwork': {
        front_default: string | null
      }
    }
    front_default: string | null
  }
  types: {
    type: {
      name: string
    }
  }[]
}

type PokemonListOptions = {
  limit?: number
  offset?: number
}

export type PokemonSearchFilters = {
  query: string
  types: string[]
}

export async function usePokemonList(options: PokemonListOptions = {}) {
  const config = useRuntimeConfig()
  const limit = options.limit ?? 100
  const offset = options.offset ?? 0
  const loadingMore = ref(false)
  const loadMoreError = ref<Error | null>(null)
  const hasMore = ref(true)
  const searchResults = ref<Pokemon[]>([])
  const searching = ref(false)
  const searchError = ref<Error | null>(null)
  const isSearching = ref(false)
  const allPokemonIndex = ref<NamedPokemon[] | null>(null)
  const pokemonDetailCache = new Map<string, Promise<Pokemon>>()
  const pokemonTypeCache = new Map<string, Promise<Set<string>>>()
  let allPokemonIndexRequest: Promise<NamedPokemon[]> | null = null
  let searchRequestId = 0

  function fetchPokemonDetail(name: string) {
    const cachedDetail = pokemonDetailCache.get(name)

    if (cachedDetail) {
      return cachedDetail
    }

    const detailRequest = $fetch<PokemonDetailResponse>(`/pokemon/${name}`, {
      baseURL: config.public.pokeapiUrl
    }).then(detail => ({
      id: detail.id,
      name,
      image:
        detail.sprites.other['official-artwork'].front_default
        ?? detail.sprites.front_default
        ?? '',
      types: detail.types.map(({ type }) => type.name)
    }) satisfies Pokemon).catch((error) => {
      pokemonDetailCache.delete(name)
      throw error
    })

    pokemonDetailCache.set(name, detailRequest)
    return detailRequest
  }

  async function fetchPokemonDetails(pokemonNames: string[]) {
    const results = new Array<Pokemon>(pokemonNames.length)
    let nextIndex = 0
    const workerCount = Math.min(12, pokemonNames.length)

    await Promise.all(
      Array.from({ length: workerCount }, async () => {
        while (nextIndex < pokemonNames.length) {
          const index = nextIndex++
          const name = pokemonNames[index]

          if (name) {
            results[index] = await fetchPokemonDetail(name)
          }
        }
      })
    )

    return results
  }

  async function fetchPokemonPage(pageOffset: number) {
    const pokemonList = await $fetch<PokemonListResponse>('/pokemon', {
      baseURL: config.public.pokeapiUrl,
      query: { limit, offset: pageOffset }
    })

    return fetchPokemonDetails(pokemonList.results.map(({ name }) => name))
  }

  const asyncData = await useAsyncData(
    `pokemon-list-${limit}-${offset}`,
    () => fetchPokemonPage(offset)
  )

  hasMore.value = (asyncData.data.value?.length ?? 0) === limit

  async function loadMore() {
    if (loadingMore.value || !hasMore.value) {
      return
    }

    loadingMore.value = true
    loadMoreError.value = null

    try {
      const currentPokemons = asyncData.data.value ?? []
      const nextPokemons = await fetchPokemonPage(offset + currentPokemons.length)

      asyncData.data.value = [...currentPokemons, ...nextPokemons]
      hasMore.value = nextPokemons.length === limit
    } catch (error) {
      loadMoreError.value = error instanceof Error
        ? error
        : new Error('Unable to load more Pokémon')
    } finally {
      loadingMore.value = false
    }
  }

  async function search(filters: PokemonSearchFilters) {
    const query = filters.query.trim().toLowerCase()

    if (!query && filters.types.length === 0) {
      resetSearch()
      return
    }

    searching.value = true
    searchError.value = null
    isSearching.value = true
    const requestId = ++searchRequestId

    try {
      if (!allPokemonIndex.value) {
        if (!allPokemonIndexRequest) {
          allPokemonIndexRequest = $fetch<PokemonListResponse>('/pokemon', {
            baseURL: config.public.pokeapiUrl,
            query: { limit: 2000, offset: 0 }
          }).then(response => response.results).catch((error) => {
            allPokemonIndexRequest = null
            throw error
          })
        }

        allPokemonIndex.value = await allPokemonIndexRequest
      }

      let candidates = allPokemonIndex.value

      if (query) {
        const numericId = /^\d+$/.test(query)
          ? Number.parseInt(query, 10)
          : null

        candidates = candidates.filter((pokemon) => {
          if (numericId !== null) {
            return Number(pokemon.url.match(/\/pokemon\/(\d+)\//)?.[1]) === numericId
          }

          return pokemon.name.includes(query)
        })
      }

      if (filters.types.length > 0) {
        const typeResponses = await Promise.all(
          filters.types.map(async (type) => {
            const cachedType = pokemonTypeCache.get(type)

            if (cachedType) {
              return cachedType
            }

            const typeRequest = $fetch<PokemonTypeResponse>(`/type/${type}`, {
              baseURL: config.public.pokeapiUrl
            }).then(response =>
              new Set(response.pokemon.map(({ pokemon }) => pokemon.name))
            ).catch((error) => {
              pokemonTypeCache.delete(type)
              throw error
            })

            pokemonTypeCache.set(type, typeRequest)
            return typeRequest
          })
        )

        candidates = candidates.filter(pokemon =>
          typeResponses.every(names => names.has(pokemon.name))
        )
      }

      const results = await fetchPokemonDetails(
        candidates.map(({ name }) => name)
      )

      if (requestId === searchRequestId) {
        searchResults.value = results
      }
    } catch (error) {
      if (requestId === searchRequestId) {
        searchResults.value = []
        searchError.value = error instanceof Error
          ? error
          : new Error('Unable to search Pokémon')
      }
    } finally {
      if (requestId === searchRequestId) {
        searching.value = false
      }
    }
  }

  function resetSearch() {
    searchRequestId++
    searchResults.value = []
    searchError.value = null
    searching.value = false
    isSearching.value = false
  }

  return {
    ...asyncData,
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
  }
}
