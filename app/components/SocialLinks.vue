<script setup lang="ts">
/**
 * Links to the store's social profiles (Settings → Social media). Renders
 * nothing if none are configured — safe to drop in anywhere (product
 * landing pages, footer) without a v-if guard at the call site.
 *
 * Two looks, picked with `variant`:
 * - "inline" (default): a plain row of small icon buttons — used in the footer.
 * - "section": a standalone, centered "Follow us" block with heading/subtitle
 *   and labelled pill buttons — used on product landing pages.
 */
const props = withDefaults(defineProps<{ variant?: 'inline' | 'section' }>(), { variant: 'inline' })
const { t } = useI18n()

const { data: settings } = await useAsyncData('social-links-settings', () => apiFetch<any>('/api/store-settings'))

const links = computed(() => {
  const social = settings.value?.socialLinks ?? {}
  return [
    { key: 'instagram', href: social.instagram, icon: 'i-simple-icons-instagram', label: 'Instagram' },
    { key: 'facebook', href: social.facebook, icon: 'i-simple-icons-facebook', label: 'Facebook' },
    { key: 'tiktok', href: social.tiktok, icon: 'i-simple-icons-tiktok', label: 'TikTok' },
  ].filter(link => !!link.href)
})
</script>

<template>
  <section v-if="links.length && props.variant === 'section'" class="border-y border-stone-200 py-10 text-center">
    <h2 class="font-display text-2xl">
      {{ t('landing.followUsHeading') }}
    </h2>
    <p class="mx-auto mt-2 max-w-md text-stone-600">
      {{ t('landing.followUsSubtitle') }}
    </p>
    <div class="mt-6 flex flex-wrap items-center justify-center gap-3">
      <a
        v-for="link in links" :key="link.key"
        :href="link.href" target="_blank" rel="noopener noreferrer"
        class="inline-flex items-center gap-2 rounded-full border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:border-stone-900 hover:bg-stone-900 hover:text-white"
      >
        <UIcon :name="link.icon" class="size-4" />
        {{ link.label }}
      </a>
    </div>
  </section>

  <div v-else-if="links.length" class="flex items-center gap-4">
    <a
      v-for="link in links" :key="link.key"
      :href="link.href" target="_blank" rel="noopener noreferrer"
      :aria-label="link.label"
      class="flex size-9 items-center justify-center rounded-full border border-stone-200 text-stone-600 transition-colors hover:border-stone-900 hover:text-stone-900"
    >
      <UIcon :name="link.icon" class="size-4" />
    </a>
  </div>
</template>
