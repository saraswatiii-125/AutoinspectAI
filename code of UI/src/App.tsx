import { useState, useEffect } from "react"
import type {
  Screen,
  UserRole,
  Vehicle,
  VehicleFormData,
  Inspection,
  AuthResponse,
  AuthUser,
} from "./types"
import {
  purgeLegacyStorage,
  loadUserVehicles,
  saveUserVehicles,
  loadUserInspections,
  saveUserInspections,
  purgeUserData,
} from "./utils/storage"
import api from "./services/api"
import ErrorBoundary from "./components/ErrorBoundary"
import Sidebar from "./components/Sidebar"
import Header from "./components/Header"
import LoginScreen from "./screens/LoginScreen"
import RegisterScreen from "./screens/RegisterScreen"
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
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null)
  const [sessionExpiredMessage, setSessionExpiredMessage] = useState<string | null>(null)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [selectedInspectionId, setSelectedInspectionId] =
    useState<string | null>("i1")
  const [inspectionStep, setInspectionStep] = useState(1)

  // Clean up legacy un-scoped localStorage keys on startup
  useEffect(() => {
    purgeLegacyStorage()
  }, [])

  // Listen for session expiration events (HTTP 401 on protected requests)
  useEffect(() => {
    api.onSessionExpired(() => {
      if (currentUser) {
        purgeUserData(currentUser.id)
      }
      api.clearAuthToken()
      setCurrentUser(null)
      setVehiclesList([])
      setInspectionsList([])
      setSelectedVehicleId(null)
      setSelectedInspectionId(null)
      setSessionExpiredMessage("Your session has expired. Please sign in again.")
      setScreen("login")
    })
  }, [currentUser])

  // User-scoped vehicles and inspections state (isolated per authenticated user)
  const [vehiclesList, setVehiclesList] = useState<Vehicle[]>([])
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null)
  const [inspectionsList, setInspectionsList] = useState<Inspection[]>([])

  // Load user-namespaced cache and fetch authoritative records from backend
  useEffect(() => {
    if (!currentUser) {
      setVehiclesList([])
      setInspectionsList([])
      setSelectedVehicleId(null)
      setSelectedInspectionId(null)
      return
    }

    // 1. Check user-namespaced cache for instant UI rendering
    const cachedVehicles = loadUserVehicles(currentUser.id)
    if (cachedVehicles && cachedVehicles.length > 0) {
      setVehiclesList(cachedVehicles)
      setSelectedVehicleId(cachedVehicles[0]?.id ?? null)
    }

    const cachedInspections = loadUserInspections(currentUser.id)
    if (cachedInspections && cachedInspections.length > 0) {
      setInspectionsList(cachedInspections)
      setSelectedInspectionId(cachedInspections[0]?.id ?? null)
    }

    // 2. Fetch authoritative data from backend with active bearer token
    let isMounted = true
    Promise.allSettled([api.fetchVehicles(), api.fetchInspections()]).then(
      ([vehResult, inspResult]) => {
        if (!isMounted) return

        if (vehResult.status === "fulfilled" && Array.isArray(vehResult.value)) {
          setVehiclesList(vehResult.value)
          saveUserVehicles(currentUser.id, vehResult.value)
          setSelectedVehicleId((prev) => {
            const exists = vehResult.value.some((v) => v.id === prev)
            return exists ? prev : (vehResult.value[0]?.id ?? null)
          })
        }

        if (inspResult.status === "fulfilled" && Array.isArray(inspResult.value)) {
          setInspectionsList(inspResult.value)
          saveUserInspections(currentUser.id, inspResult.value)
          setSelectedInspectionId((prev) => {
            const exists = inspResult.value.some((i) => i.id === prev)
            return exists ? prev : (inspResult.value[0]?.id ?? null)
          })
        }
      },
    )

    return () => {
      isMounted = false
    }
  }, [currentUser])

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

    // Asynchronously persist to backend API
    api
      .createVehicle({
        id: newVehicle.id,
        make: data.make,
        model: data.model,
        year: data.year,
        registration: data.registration,
        color: data.color,
        image: data.image,
      })
      .catch((err) => {
        console.warn(
          "Could not sync vehicle to backend API (cached locally):",
          err,
        )
      })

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

    // Asynchronously update in backend API
    api
      .updateVehicle(id, {
        make: data.make,
        model: data.model,
        year: data.year,
        registration: data.registration,
        color: data.color,
        image: data.image,
      })
      .catch((err) => {
        console.warn("Could not sync vehicle update to backend API:", err)
      })
  }

  const handleDeleteVehicle = (id: string) => {
    setVehiclesList((prev) => {
      const updated = prev.filter((v) => v.id !== id)
      if (selectedVehicleId === id) {
        setSelectedVehicleId(updated[0]?.id ?? null)
      }
      return updated
    })

    // Asynchronously delete in backend API
    api.deleteVehicle(id).catch((err) => {
      console.warn("Could not sync vehicle deletion to backend API:", err)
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

    // Asynchronously persist to backend API
    api
      .createInspection({
        id: newInspection.id,
        vehicleId: newInspection.vehicleId,
        date: newInspection.date,
        status: newInspection.status,
        overallScore: newInspection.overallScore,
        totalCostMin: newInspection.totalCostMin,
        totalCostMax: newInspection.totalCostMax,
        damages: newInspection.damages,
        images: newInspection.images,
        aiInsights: newInspection.aiInsights,
      })
      .catch((err) => {
        console.warn(
          "Could not sync inspection to backend API (cached locally):",
          err,
        )
      })
  }

  const sidebarWidth = sidebarCollapsed ? 64 : 220

  const handleLogin = (authData: AuthResponse) => {
    if (authData?.accessToken) {
      api.setAuthToken(authData.accessToken)
    }
    if (authData?.user) {
      setCurrentUser(authData.user)
    }
    setSessionExpiredMessage(null)
    setScreen("dashboard")
  }

  const handleLogout = () => {
    if (currentUser) {
      purgeUserData(currentUser.id)
    }
    api.logout()
    setCurrentUser(null)
    setVehiclesList([])
    setInspectionsList([])
    setSelectedVehicleId(null)
    setSelectedInspectionId(null)
    setSessionExpiredMessage(null)
    setScreen("login")
  }

  if (screen === "login") {
    return (
      <LoginScreen
        onLogin={handleLogin}
        onNavigateRegister={() => {
          setSessionExpiredMessage(null)
          setScreen("register")
        }}
        sessionExpiredMessage={sessionExpiredMessage}
      />
    )
  }

  if (screen === "register") {
    return (
      <RegisterScreen
        onRegisterSuccess={() => {
          setSessionExpiredMessage(null)
          setScreen("login")
        }}
        onNavigateLogin={() => {
          setSessionExpiredMessage(null)
          setScreen("login")
        }}
      />
    )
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
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <Header
        currentScreen={screen}
        sidebarWidth={sidebarWidth}
        onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
        setScreen={handleSetScreen}
        selectedVehicle={activeVehicle}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      <main
        className="transition-all duration-300"
        style={{ marginLeft: sidebarWidth, paddingTop: 60 }}
      >
        <div className="px-6 py-6 max-w-[1440px]">
          <ErrorBoundary onReset={() => setScreen("dashboard")}>
            {screen === "dashboard" && (
              <Dashboard
                setScreen={handleSetScreen}
                setSelectedInspection={setSelectedInspectionId}
                selectedVehicle={activeVehicle}
                vehiclesList={vehiclesList}
                inspectionsList={inspectionsList}
                currentUser={currentUser}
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
              <Analytics inspections={inspectionsList} vehicles={vehiclesList} />
            )}
            {screen === "settings" && <Settings currentUser={currentUser} />}
          </ErrorBoundary>
        </div>
      </main>
    </div>
  )
}
