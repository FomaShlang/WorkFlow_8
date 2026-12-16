<script setup lang="ts">
definePageMeta({ layout: 'public' })
useSeoMeta({ title: 'WorkFlow — поддержка, в которой ничего не теряется', description: 'Заявки, исполнители и история обращений в одной системе.', ogTitle: 'WorkFlow — поддержка клиентов', ogDescription: 'Заявки, исполнители и история обращений в одной системе.' })

const features = [
  { icon: '1', title: 'Все обращения рядом', text: 'Заявки, комментарии и история изменений в одном месте.' },
  { icon: '2', title: 'Понятная ответственность', text: 'У каждой заявки есть исполнитель, статус и приоритет.' },
  { icon: '3', title: 'Контроль сроков', text: 'Приоритеты и таймлайн помогают не упускать важное.' }
]
const chips = ['Создайте заявку', 'Назначьте исполнителя', 'Подтвердите решение']
</script>

<template>
  <div class="page">
    <section class="hero">
      <div class="hero__text">
        <h1>Поддержка, в которой ничего не теряется</h1>
        <p class="muted">Единая система обработки заявок для команды: от обращения клиента до подтверждённого решения.</p>
        <BaseButton to="/login">Начать работу</BaseButton>
      </div>
      <svg class="hero__art" viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#4fd1a5" /><stop offset=".5" stop-color="#7c5cff" /><stop offset="1" stop-color="#b25cf0" />
          </linearGradient>
        </defs>
        <path d="M32 4 56 18v28L32 60 8 46V18z" fill="none" stroke="url(#hg)" stroke-width="9" stroke-linejoin="round" />
      </svg>
    </section>

    <ul class="grid grid--features" aria-label="Как это работает">
      <li v-for="(c, i) in chips" :key="c" class="card feature">
        <span class="feature__icon" aria-hidden="true">{{ i + 1 }}</span>
        <span>{{ c }}</span>
      </li>
    </ul>

    <section class="stack" aria-labelledby="features-title">
      <h2 id="features-title">Одна система для всей команды</h2>
      <ul class="grid grid--features">
        <li v-for="f in features" :key="f.title" class="card stack">
          <h3>{{ f.title }}</h3>
          <p class="muted">{{ f.text }}</p>
        </li>
      </ul>
    </section>
  </div>
</template>
