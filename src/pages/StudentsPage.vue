<script setup>
import { ref, computed } from 'vue'
import { date, useQuasar } from 'quasar'
import { useLocalStorage } from '../composables/useLocalStorage.js'
import { PASS_GRADE } from '../constants.js'
import StudentDialog from '../components/StudentDialog.vue'

const $q = useQuasar()

const students = useLocalStorage('students', [
  { id: 1, name: 'Ali', grade: 80, group: 'ВТ-21', addedAt: new Date(2026, 8, 1).getTime() },
  { id: 2, name: 'Sara', grade: 90, group: 'ВТ-22', addedAt: new Date(2026, 8, 1).getTime() },
  { id: 3, name: 'Omar', grade: 55, group: 'ВТ-21', addedAt: new Date(2026, 8, 2).getTime() },
  { id: 4, name: 'Amina', grade: 96, group: 'ВТ-22', addedAt: new Date(2026, 8, 3).getTime() },
  { id: 5, name: 'Timur', grade: 73, group: 'ВТ-23', addedAt: new Date(2026, 8, 4).getTime() },
  { id: 6, name: 'Dana', grade: 64, group: 'ВТ-23', addedAt: new Date(2026, 8, 4).getTime() },
])

const columns = [
  { name: 'name', label: 'Имя', field: 'name', align: 'left', sortable: true },
  {
    name: 'group',
    label: 'Группа',
    field: 'group',
    align: 'left',
    sortable: true,
    format: (val) => val || '—',
  },
  { name: 'grade', label: 'Оценка', field: 'grade', align: 'center', sortable: true },
  {
    name: 'status',
    label: 'Статус',
    field: (row) => (row.grade >= PASS_GRADE ? 'Сдал' : 'Не сдал'),
    align: 'center',
  },
  {
    name: 'addedAt',
    label: 'Добавлен',
    field: 'addedAt',
    align: 'center',
    format: (val) => date.formatDate(val, 'DD.MM.YYYY') || '—',
  },
  { name: 'actions', label: 'Действия', field: 'actions', align: 'right' },
]

const filter = ref('')
const selected = ref([])
const pagination = ref({
  sortBy: 'grade',
  descending: true,
  page: 1,
  rowsPerPage: 0,
})

const average = computed(() => {
  if (students.value.length === 0) return 0
  const sum = students.value.reduce((acc, s) => acc + s.grade, 0)
  return Math.round(sum / students.value.length)
})

const dialogOpen = ref(false)
const editing = ref(null)

function openAdd() {
  editing.value = null
  dialogOpen.value = true
}

function openEdit(row) {
  editing.value = row
  dialogOpen.value = true
}

function onSave({ name, group, grade }) {
  if (editing.value) {
    editing.value.name = name
    editing.value.group = group
    editing.value.grade = grade
    $q.notify({ type: 'positive', message: 'Данные сохранены' })
  } else {
    const nextId = students.value.reduce((m, s) => Math.max(m, s.id), 0) + 1
    students.value.push({ id: nextId, name, group, grade, addedAt: Date.now() })
    $q.notify({ type: 'positive', message: `Студент ${name} добавлен` })
  }
}

function changeGrade(row) {
  $q.dialog({
    title: 'Изменение оценки',
    message: `Введите новую оценку для студента ${row.name}`,
    prompt: {
      model: String(row.grade),
      type: 'text',
      inputmode: 'decimal',
    },
    cancel: 'Отмена',
    ok: { label: 'Сохранить', color: 'primary' },
    persistent: true,
  }).onOk((value) => {
    const grade = Number(value)
    if (value.trim() === '' || !Number.isFinite(grade) || grade < 0 || grade > 100) {
      $q.notify({ type: 'negative', message: 'Введите число от 0 до 100' })
      return
    }

    row.grade = grade
    $q.notify({ type: 'positive', message: 'Оценка обновлена' })
  })
}

function confirmDelete(row) {
  $q.dialog({
    title: 'Удаление',
    message: `Удалить студента ${row.name}?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(() => {
    students.value = students.value.filter((s) => s.id !== row.id)
    selected.value = selected.value.filter((s) => s.id !== row.id)
    $q.notify({ type: 'info', message: 'Студент удалён' })
  })
}

function confirmDeleteSelected() {
  const ids = selected.value.map((s) => s.id)
  $q.dialog({
    title: 'Удаление',
    message: `Удалить выбранных студентов (${ids.length})?`,
    cancel: 'Отмена',
    ok: { label: 'Удалить', color: 'negative' },
    persistent: true,
  }).onOk(() => {
    students.value = students.value.filter((s) => !ids.includes(s.id))
    selected.value = []
    $q.notify({ type: 'info', message: `Удалено: ${ids.length}` })
  })
}
</script>

<template>
  <q-page padding>
    <div class="row items-center q-mb-md">
      <h1 class="text-h5 q-my-none">Студенты</h1>
      <q-space />
      <q-badge color="primary" class="q-pa-sm">
        Средний балл: {{ average }}
      </q-badge>
    </div>

    <q-table
      title="Список студентов"
      :rows="students"
      :columns="columns"
      row-key="id"
      :filter="filter"
      v-model:pagination="pagination"
      :rows-per-page-options="[0, 5, 10, 20]"
      selection="multiple"
      v-model:selected="selected"
      no-data-label="Студентов нет"
      flat
      bordered
    >
      <template #top-right>
        <div class="row items-center q-gutter-sm">
          <q-btn
            v-if="selected.length"
            color="negative"
            flat
            icon="delete"
            :label="`Удалить (${selected.length})`"
            @click="confirmDeleteSelected"
          />
          <q-input
            v-model="filter"
            dense
            outlined
            debounce="300"
            placeholder="Поиск"
            aria-label="Поиск студентов"
          >
            <template #append>
              <q-icon name="search" />
            </template>
          </q-input>
          <q-btn color="primary" icon="add" label="Добавить" @click="openAdd" />
        </div>
      </template>

      <template #body-cell-grade="props">
        <q-td :props="props">
          <q-badge
            :color="props.row.grade >= PASS_GRADE ? 'positive' : 'negative'"
            :label="props.row.grade"
          />
        </q-td>
      </template>

      <template #body-cell-actions="props">
        <q-td :props="props">
          <q-btn
            flat round dense color="primary" icon="edit"
            aria-label="Редактировать студента"
            @click="openEdit(props.row)"
          />
          <q-btn
            flat round dense color="primary" icon="grade"
            aria-label="Изменить оценку"
            @click="changeGrade(props.row)"
          />
          <q-btn
            flat round dense color="negative" icon="delete"
            aria-label="Удалить студента"
            @click="confirmDelete(props.row)"
          />
        </q-td>
      </template>
    </q-table>

    <StudentDialog v-model="dialogOpen" :student="editing" @save="onSave" />
  </q-page>
</template>
