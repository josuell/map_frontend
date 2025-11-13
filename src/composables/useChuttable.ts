import { ref, watch } from 'vue'
import { chuttableStatus, currentParcelleId } from '@/stores'
import { saveChuttable } from '@/api/chuttable.api'

export function useChuttable() {
  // Local form state
  const formData = ref({
    chuttable: false,
    sdp_brut: ['', ''],
    sdp_minus_25: ['', ''],
    shab: ['', ''],
    stationnement: ['', ''],
  })

  // Modal ref
  const traiteModal = ref(null)

  // Reset form
  const resetForm = () => {
    formData.value = {
      chuttable: false,
      sdp_brut: ['', ''],
      sdp_minus_25: ['', ''],
      shab: ['', ''],
      stationnement: ['', ''],
    }
  }

  // Confirm and save data
  const confirmTraite = async () => {
    try {
      // Check if the building is already treated
      const isAlreadyTreated =
        chuttableStatus.value.data && !chuttableStatus.value.data.notTreated
      const chuttableId = chuttableStatus.value.data?.id

      // Use API service instead of direct fetch
      const result = await saveChuttable(
        currentParcelleId.value,
        {
          chuttable: formData.value.chuttable,
          sdp_brut: formData.value.sdp_brut,
          sdp_minus_25: formData.value.sdp_minus_25,
          shab: formData.value.shab,
          stationnement: formData.value.stationnement,
        },
        isAlreadyTreated ? chuttableId : undefined,
      )

      // Update chuttable status
      chuttableStatus.value = {
        treated: true,
        data: result,
        loading: false,
        error: null,
      }

      traiteModal.value?.closeModal()

      // Reset form after successful save
      resetForm()
    } catch (error) {
      throw error;
    }
  }

  // Open modal with optional pre-fill
  const showModal = (forceChuttable: boolean | null = null) => {
    // Pre-fill form with existing data if available
    if (chuttableStatus.value.data && !chuttableStatus.value.data.notTreated) {
      formData.value = {
        // If forceChuttable is set, use it; otherwise use DB value
        chuttable:
          forceChuttable !== null ? forceChuttable : chuttableStatus.value.data.chuttable,
        sdp_brut: chuttableStatus.value.data.sdp_brut || ['', ''],
        sdp_minus_25: chuttableStatus.value.data.sdp_minus_25 || ['', ''],
        shab: chuttableStatus.value.data.shab || ['', ''],
        stationnement: chuttableStatus.value.data.stationnement || ['', ''],
      }
    } else if (forceChuttable !== null) {
      // New parcel, but force chuttable value
      formData.value.chuttable = forceChuttable
    }

    // Open modal via component ref
    traiteModal.value?.showModal()
  }

  // Close modal and reset
  const closeTraiteModal = () => {
    traiteModal.value?.closeModal()
    // Reset form when closing modal
    resetForm()
  }

  // Mark as chuttable
  const markChuttable = () => {
    // Open modal with chuttable forced to true
    showModal(true)
  }

  // Handler for modal confirmation (forces chuttable to true)
  const handleModalConfirm = () => {
    // Force chuttable to true before confirming
    formData.value.chuttable = true
    confirmTraite()
  }

  // Mark as non-chuttable
  const markNonChuttable = async () => {
    try {
      // Check if building is already treated
      const isAlreadyTreated =
        chuttableStatus.value.data && !chuttableStatus.value.data.notTreated
      const chuttableId = chuttableStatus.value.data?.id

      // Use API service instead of direct fetch
      const result = await saveChuttable(
        currentParcelleId.value,
        {
          chuttable: false,
          sdp_brut: chuttableStatus.value.data?.sdp_brut || formData.value.sdp_brut,
          sdp_minus_25: chuttableStatus.value.data?.sdp_minus_25 || formData.value.sdp_minus_25,
          shab: chuttableStatus.value.data?.shab || formData.value.shab,
          stationnement: chuttableStatus.value.data?.stationnement || formData.value.stationnement,
        },
        isAlreadyTreated ? chuttableId : undefined,
      )

      // Update chuttable status
      chuttableStatus.value = {
        treated: true,
        data: result,
        loading: false,
        error: null,
      }

      traiteModal.value?.closeModal()

      // Reset form after update
      resetForm()
    } catch (error) {
      throw error;
    } finally {
      traiteModal.value?.closeModal()
    }
  }

  // Watcher: Reset form when changing parcel
  watch(currentParcelleId, () => {
    // Reset form on every parcel change
    resetForm()
  })

  return {
    formData,
    traiteModal,
    confirmTraite,
    showModal,
    closeTraiteModal,
    markChuttable,
    markNonChuttable,
    handleModalConfirm,
  }
}
