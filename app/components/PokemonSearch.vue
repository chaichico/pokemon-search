<script setup lang="ts">
const props = defineProps<{
  loading?: boolean
  initialQuery?: string
  initialTypes?: string[]
}>()

const emit = defineEmits<{
  search: [filters: { query: string, types: string[] }]
  reset: []
}>()

const query = ref(props.initialQuery ?? '')
const selectedTypes = ref([...(props.initialTypes ?? [])])
const debounceDelay = 500
let searchTimeout: ReturnType<typeof setTimeout> | undefined
let resetting = false

const typeOptions = [
  { label: 'Normal', value: 'normal' },
  { label: 'Fire', value: 'fire' },
  { label: 'Water', value: 'water' },
  { label: 'Electric', value: 'electric' },
  { label: 'Grass', value: 'grass' },
  { label: 'Ice', value: 'ice' },
  { label: 'Fighting', value: 'fighting' },
  { label: 'Poison', value: 'poison' },
  { label: 'Ground', value: 'ground' },
  { label: 'Flying', value: 'flying' },
  { label: 'Psychic', value: 'psychic' },
  { label: 'Bug', value: 'bug' },
  { label: 'Rock', value: 'rock' },
  { label: 'Ghost', value: 'ghost' },
  { label: 'Dragon', value: 'dragon' },
  { label: 'Dark', value: 'dark' },
  { label: 'Steel', value: 'steel' },
  { label: 'Fairy', value: 'fairy' }
]

const hasFilters = computed(() =>
  query.value.trim().length > 0 || selectedTypes.value.length > 0
)

function emitSearch() {
  emit('search', {
    query: query.value.trim(),
    types: [...selectedTypes.value]
  })
}

function search() {
  searchNow()
}

function searchNow() {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }

  emitSearch()
}

function scheduleSearch() {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }

  searchTimeout = setTimeout(emitSearch, debounceDelay)
}

function reset() {
  resetting = true

  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }

  query.value = ''
  selectedTypes.value = []
  emit('reset')

  nextTick(() => {
    resetting = false
  })
}

watch(query, () => {
  if (!resetting) {
    scheduleSearch()
  }
})
onBeforeUnmount(() => {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }
})
</script>

<template>
  <form
    class="flex w-full flex-col gap-3 p-4 sm:flex-row sm:items-end"
    @submit.prevent="search"
  >
    <UFormField
      label="ID or name"
      class="min-w-0 flex-1"
    >
      <UInput
        v-model="query"
        icon="i-lucide-search"
        placeholder="0001 or bulbasaur"
        class="w-full"
      />
    </UFormField>

    <UFormField
      label="Types"
      class="min-w-0 flex-1"
    >
      <USelectMenu
        v-model="selectedTypes"
        :items="typeOptions"
        value-key="value"
        multiple
        searchable
        placeholder="Select types"
        class="w-full capitalize"
      >
        <template #item="{ item }">
          <div class="flex w-full items-center justify-between gap-2">
            <PokemonTypeBadge :type="item.value" />
            <UIcon
              v-if="selectedTypes.includes(item.value)"
              name="i-lucide-check"
              class="size-4 text-primary"
            />
          </div>
        </template>
        <template #default>
          <div
            v-if="selectedTypes.length"
            class="flex flex-wrap gap-1"
          >
            <PokemonTypeBadge
              v-for="type in selectedTypes"
              :key="type"
              :type="type"
            />
          </div>
          <span
            v-else
            class="text-dimmed"
          >
            Select types
          </span>
        </template>
      </USelectMenu>
    </UFormField>

    <div class="flex shrink-0 gap-2">
      <UButton
        type="submit"
        label="Search"
        icon="i-lucide-search"
        :loading="loading"
      />
      <UButton
        type="button"
        icon="i-lucide-rotate-ccw"
        color="neutral"
        variant="outline"
        aria-label="Reset filters"
        title="Reset filters"
        :disabled="!hasFilters"
        @click="reset"
      />
    </div>
  </form>
</template>
