<template>
  <UApp>
    <header class="min-h-32 border-b border-default">
      <div class="relative mx-auto flex min-h-32 max-w-7xl items-center justify-center px-4 sm:px-6 lg:px-8">
        <NuxtLink
          to="/pokemon"
          aria-label="Pokémon home"
        >
          <img
            src="/pokemon-logo.png"
            alt="Pokémon"
            class="h-24 w-auto object-contain sm:h-28"
          >
        </NuxtLink>

        <div class="absolute right-4 sm:right-6 lg:right-8">
          <UColorModeButton />
        </div>
      </div>
    </header>

    <div>
      <NuxtPage />
    </div>
  </UApp>
</template>
