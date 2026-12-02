<script setup lang="ts">
const props = defineProps<{
  type: string
}>()

const typeClasses: Record<string, string> = {
  normal: 'bg-stone-400 text-white',
  fire: 'bg-orange-500 text-white',
  water: 'bg-blue-500 text-white',
  electric: 'bg-yellow-400 text-slate-900',
  grass: 'bg-green-500 text-white',
  ice: 'bg-cyan-300 text-slate-900',
  fighting: 'bg-red-700 text-white',
  poison: 'bg-purple-500 text-white',
  ground: 'bg-amber-600 text-white',
  flying: 'bg-indigo-300 text-slate-900',
  psychic: 'bg-pink-500 text-white',
  bug: 'bg-lime-600 text-white',
  rock: 'bg-yellow-700 text-white',
  ghost: 'bg-violet-700 text-white',
  dragon: 'bg-indigo-700 text-white',
  dark: 'bg-slate-700 text-white',
  steel: 'bg-slate-400 text-white',
  fairy: 'bg-pink-300 text-slate-900'
}
</script>

<template>
  <span
    :class="[
      'inline-flex h-6 w-20 items-center justify-center rounded-md text-xs font-medium capitalize',
      typeClasses[props.type] ?? 'bg-accented text-inverted'
    ]"
  >
    {{ props.type }}
  </span>
</template>
