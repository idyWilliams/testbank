import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Beneficiary {
  id: string
  name: string
  accountNumber: string
  bank: string
  nickname?: string
}

export const useBeneficiariesStore = defineStore('beneficiaries', () => {
  // Static seed list — replace with fetchBeneficiaries() if a backend endpoint is added
  const beneficiaries = ref<Beneficiary[]>([
    { id: '1', name: 'Amara Okafor', accountNumber: '4444444431', bank: 'TestBank', nickname: 'Amara' },
    { id: '2', name: 'Chuka Eze',    accountNumber: '5444444452', bank: 'TestBank', nickname: 'Chuka' },
    { id: '3', name: 'Ngozi Adeyemi', accountNumber: '6444444433', bank: 'TestBank', nickname: 'Ngozi' },
    { id: '4', name: 'Emeka Nwosu',  accountNumber: '7444444485', bank: 'TestBank' },
  ])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const selectedBeneficiary = ref<Beneficiary | null>(null)

  function selectBeneficiary(b: Beneficiary | null) {
    selectedBeneficiary.value = b
  }

  function getById(id: string): Beneficiary | undefined {
    return beneficiaries.value.find((b) => b.id === id)
  }

  return { beneficiaries, loading, error, selectedBeneficiary, selectBeneficiary, getById }
})
