export function useApiError(error: { value: { statusCode?: number; status?: number } | null | undefined }) {
  return computed(() => {
    const code = error.value?.statusCode ?? error.value?.status
    return code === 429 ? 'Слишком много запросов. Подождите немного и попробуйте снова.' : code === 500 ? 'Сервер временно недоступен. Попробуйте ещё раз.' : 'Не удалось загрузить данные. Проверьте соединение и попробуйте снова.'
  })
}
