<script setup lang="ts">
import { h } from 'vue'
import type { TableColumn, TableRow } from '@nuxt/ui'
import type { Pokemon } from '~/composables/usePokemonList'
import PokemonTypeBadge from '~/components/PokemonTypeBadge.vue'

defineProps<{
  pokemons: Pokemon[]
}>()

const columns: TableColumn<Pokemon>[] = [
  {
    accessorKey: 'id',
    header: '#',
    cell: ({ row }) =>
      h('span', { class: 'text-default' }, String(row.getValue('id')).padStart(4, '0'))
  },
  {
    accessorKey: 'image',
    header: 'Image',
    cell: ({ row }) => {
      const pokemon = row.original

      return h('img', {
        src: pokemon.image,
        alt: pokemon.name,
        class: 'size-16 object-contain',
        loading: 'lazy',
        decoding: 'async'
      })
    }
  },
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row }) => {
      const name = row.getValue('name') as string

      return h('span', { class: 'capitalize text-default' }, name)
    }
  },
  {
    accessorKey: 'types',
    header: 'Type',
    cell: ({ row }) => {
      return h(
        'div',
        { class: 'flex flex-col items-start gap-1' },
        row.original.types.map(type =>
          h(PokemonTypeBadge, { type })
        )
      )
    }
  }
]

function onSelect(_event: Event, row: TableRow<Pokemon>) {
  return navigateTo(`/pokemon/${row.original.name}`)
}
</script>

<template>
  <UTable
    :data="pokemons"
    :columns="columns"
    :ui="{ tr: 'cursor-pointer' }"
    class="flex-1 font-mono"
    @select="onSelect"
  />
</template>
