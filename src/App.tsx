import { useState, useEffect } from "react"
import type { Screen, UserRole, Vehicle, VehicleFormData, Inspection } from "./types"
import { vehicles as initialVehicles, inspections as initialInspections } from "./data"
import Sidebar from "./components/Sidebar"
import Header from "./components/Header"
import LoginScreen from "./screens/LoginScreen"
import Dashboard from "./screens/Dashboard"
import NewInspection from "./screens/NewInspection"
import InspectionResults from "./screens/InspectionResults"
import MyVehicles from "./screens/MyVehicles"
import InspectionHistory from "./screens/InspectionHistory"
import Reports from "./screens/Reports"
import RepairEstimates from "./screens/RepairEstimates"
import AIAssistant from "./screens/AIAssistant"
import Analytics from "./screens/Analytics"
import Settings from "./screens/Settings"

export default function App() {
  const [screen, setScreen] = useState<Screen>("login")
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [selectedInspectionId, setSelectedInspectionId] =
    useState<string | null>("i1")
  const [inspectionStep, setInspectionStep] = useState(1)

  // Vehicle list with safe localStorage initialization and seed fallback
  const [vehiclesList, setVehiclesList] = useState<Vehicle[]>(() => {
    try {
      const saved = localStorage.getItem("autoinspect_vehicles")
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
        }
      }
    } catch (e) {
      console.error("Failed to load vehicles from localStorage:", e)
    }
    return initialVehicles
  })

  // Selected vehicle with safe localStorage initialization
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    () => {
      try {
        const saved = localStorage.getItem("autoinspect_selected_vehicle_id")
        if (saved) return saved
      } catch (e) {
        console.error(
          "Failed to load selected vehicle id from localStorage:",
          e,
        )
      }
      return "v1"
    },
  )

  // Inspection list with safe localStorage initialization and seed fallback
  const [inspectionsList, setInspectionsList] = useState<Inspection[]>(() => {
    try {
      const saved = localStorage.getItem("autoinspect_inspections")
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed
        }
      }
    } catch (e) {
      console.error("Failed to load inspections from localStorage:", e)
    }
    return initialInspections
  })

  // Persist vehicles on change
  useEffect(() => {
    try {
      localStorage.setItem("autoinspect_vehicles", JSON.stringify(vehiclesList))
    } catch (e) {
      console.error("Failed to save vehicles to localStorage:", e)
    }
  }, [vehiclesList])

  // Persist selected vehicle id on change
  useEffect(() => {
    try {
      if (selectedVehicleId) {
        localStorage.setItem(
          "autoinspect_selected_vehicle_id",
          selectedVehicleId,
        )
      } else {
        localStorage.removeItem("autoinspect_selected_vehicle_id")
      }
    } catch (e) {
      console.error("Failed to save selected vehicle id to localStorage:", e)
    }
  }, [selectedVehicleId])

  // Persist inspections on change
  useEffect(() => {
    try {
      localStorage.setItem(
        "autoinspect_inspections",
        JSON.stringify(inspectionsList),
      )
    } catch (e) {
      console.error("Failed to save inspections to localStorage:", e)
    }
  }, [inspectionsList])

  const activeVehicle =
    vehiclesList.find((v) => v.id === selectedVehicleId) ??
    vehiclesList[0] ??
    null

  const handleAddVehicle = (data: VehicleFormData): Vehicle => {
    const newVehicle: Vehicle = {
      id: `v_${Date.now()}`,
      make: data.make,
      model: data.model,
      year: data.year,
      registration: data.registration,
      color: data.color,
      image: data.image,
      inspections: [],
      healthScore: 100,
      latestInspectionDate: undefined,
    }
    setVehiclesList((prev) => [newVehicle, ...prev])
    setSelectedVehicleId(newVehicle.id)
    return newVehicle
  }

  const handleUpdateVehicle = (id: string, data: VehicleFormData) => {
    setVehiclesList((prev) =>
      prev.map((v) =>
        v.id === id
          ? {
              ...v,
              make: data.make,
              model: data.model,
              year: data.year,
              registration: data.registration,
              color: data.color,
              image: data.image || v.image,
            }
          : v,
      ),
    )
  }

  const handleDeleteVehicle = (id: string) => {
    setVehiclesList((prev) => {
      const updated = prev.filter((v) => v.id !== id)
      if (selectedVehicleId === id) {
        setSelectedVehicleId(updated[0]?.id ?? null)
      }
      return updated
    })
  }

  const handleAddInspection = (newInspection: Inspection) => {
    setInspectionsList((prev) => [newInspection, ...prev])
    setSelectedInspectionId(newInspection.id)

    // Update the linked vehicle's inspection IDs, health score, and latest date
    setVehiclesList((prevVehicles) =>
      prevVehicles.map((v) => {
        if (v.id === newInspection.vehicleId) {
          const updatedInspections = v.inspections.includes(newInspection.id)
            ? v.inspections
            : [newInspection.id, ...v.inspections]
          return {
            ...v,
            inspections: updatedInspections,
            healthScore: newInspection.overallScore,
            latestInspectionDate: newInspection.date,
          }
        }
        return v
      }),
    )
  }

  const sidebarWidth = sidebarCollapsed ? 64 : 220

  const handleLogin = (_role: UserRole) => {
    setScreen("dashboard")
  }

  if (screen === "login") {
    return <LoginScreen onLogin={handleLogin} />
  }

  const handleSetScreen = (s: Screen) => {
    setScreen(s)
    if (s === "new-inspection") {
      setInspectionStep(1)
    }
  }

  return (
    <div className="min-h-screen" style={{ background: "#060b14" }}>
      <Sidebar
        currentScreen={screen}
        setScreen={handleSetScreen}
        collapsed={sidebarCollapsed}
      />

      <Header
        currentScreen={screen}
        sidebarWidth={sidebarWidth}
        onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
        setScreen={handleSetScreen}
        selectedVehicle={activeVehicle}
      />

      <main
        className="transition-all duration-300"
        style={{ marginLeft: sidebarWidth, paddingTop: 60 }}
      >
        <div className="px-6 py-6 max-w-[1440px]">
          {screen === "dashboard" && (
            <Dashboard
              setScreen={handleSetScreen}
              setSelectedInspection={setSelectedInspectionId}
              selectedVehicle={activeVehicle}
              vehiclesList={vehiclesList}
              inspectionsList={inspectionsList}
            />
          )}

          {(screen === "my-vehicles" || screen === "vehicle-detail") && (
            <MyVehicles
              vehicles={vehiclesList}
              selectedVehicleId={selectedVehicleId}
              setScreen={handleSetScreen}
              setSelectedInspection={setSelectedInspectionId}
              setSelectedVehicle={setSelectedVehicleId}
              onAddVehicle={handleAddVehicle}
              onUpdateVehicle={handleUpdateVehicle}
              onDeleteVehicle={handleDeleteVehicle}
              inspections={inspectionsList}
            />
          )}

          {screen === "new-inspection" && (
            <NewInspection
              step={inspectionStep}
              setStep={setInspectionStep}
              setScreen={handleSetScreen}
              setSelectedInspection={setSelectedInspectionId}
              vehicles={vehiclesList}
              selectedVehicleId={selectedVehicleId}
              setSelectedVehicleId={setSelectedVehicleId}
              onAddVehicle={handleAddVehicle}
              onAddInspection={handleAddInspection}
            />
          )}

          {screen === "inspection-results" && selectedInspectionId && (
            <InspectionResults
              inspectionId={selectedInspectionId}
              setScreen={handleSetScreen}
              inspections={inspectionsList}
              vehicles={vehiclesList}
            />
          )}

          {screen === "inspection-history" && (
            <InspectionHistory
              setScreen={handleSetScreen}
              setSelectedInspection={setSelectedInspectionId}
              inspections={inspectionsList}
              vehicles={vehiclesList}
            />
          )}

          {screen === "reports" && (
            <Reports
              setScreen={handleSetScreen}
              setSelectedInspection={setSelectedInspectionId}
              inspections={inspectionsList}
              vehicles={vehiclesList}
              selectedInspectionId={selectedInspectionId}
            />
          )}

          {screen === "repair-estimates" && (
            <RepairEstimates
              inspectionId={selectedInspectionId ?? "i1"}
              setScreen={handleSetScreen}
              inspections={inspectionsList}
              vehicles={vehiclesList}
              selectedVehicle={activeVehicle}
            />
          )}

          {screen === "ai-assistant" && (
            <AIAssistant
              selectedVehicle={activeVehicle}
              selectedVehicleId={selectedVehicleId}
              inspections={inspectionsList}
              vehicles={vehiclesList}
              selectedInspectionId={selectedInspectionId}
            />
          )}

          {screen === "analytics" && (
            <Analytics
              inspections={inspectionsList}
              vehicles={vehiclesList}
            />
          )}
          {screen === "settings" && <Settings />}
        </div>
      </main>
    </div>
  )
}
