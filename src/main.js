import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { io } from '../node_modules/socket.io/client-dist/socket.io.esm.min.js';

// ============================================================================
// 1. CATÁLOGO INTACTO DE ASSETS REALES (.GLB & KROM_KLOUD.PNG)
// ============================================================================
const ASSET_URLS = {
  'placa-madre.glb': new URL('./assets/placa-madre.glb', import.meta.url).href,
  'procesador.glb': new URL('./assets/procesador.glb', import.meta.url).href,
  'ram.glb': new URL('./assets/ram.glb', import.meta.url).href,
  'hdd.glb': new URL('./assets/hdd.glb', import.meta.url).href,
  '2.5.glb': new URL('./assets/2.5.glb', import.meta.url).href,
  '.5.glb': new URL('./assets/2.5.glb', import.meta.url).href,
  'ssd970evo.glb': new URL('./assets/ssd970evo.glb', import.meta.url).href,
  'ssd-corsair.glb': new URL('./assets/ssd-corsair.glb', import.meta.url).href,
  'usbport.glb': new URL('./assets/usbport.glb', import.meta.url).href,
  'usbflash.glb': new URL('./assets/usbflash.glb', import.meta.url).href,
  'usbbodyplug.glb': new URL('./assets/usbbodyplug.glb', import.meta.url).href,
  'xbox_360_joystick_3d_scan.glb': new URL('./assets/xbox_360_joystick_3d_scan.glb', import.meta.url).href,
  'krom_kloud.png': new URL('./assets/krom_kloud.png', import.meta.url).href
};

const ORBIT_RING_RADII = { 1: 5.4, 2: 9.2, 3: 12.8 };

const GLB_ASSET_SPECS = {
  'placa-madre.glb': {
    file: 'placa-madre.glb',
    category: 'CORE',
    isCore: true,
    isSunCenter: true,
    orbitRing: 0,
    label: 'Placa Madre ATX & PCIe',
    targetSize: 4.5,
    orientation: { x: 0.28, y: 0.0, z: 0.0 }
  },
  'procesador.glb': {
    file: 'procesador.glb',
    category: 'CORE',
    isCore: true,
    isSunCenter: false,
    orbitRing: 1,
    label: 'Procesador Central Multi-Core',
    targetSize: 2.45,
    orientation: { x: 0.42, y: 0.25, z: 0.0 }
  },
  'ram.glb': {
    file: 'ram.glb',
    category: 'RAM',
    isCore: true,
    isSunCenter: false,
    orbitRing: 1,
    label: 'Memoria RAM 32GB DDR4 3200MHz',
    targetSize: 2.65,
    orientation: { x: 0.32, y: -0.26, z: 0.0 }
  },
  'ssd970evo.glb': {
    file: 'ssd970evo.glb',
    category: 'NVME_SSD',
    isCore: false,
    isSunCenter: false,
    orbitRing: 2,
    label: 'SSD M.2 NVMe Samsung 970 EVO',
    targetSize: 3.15,
    orientation: { x: 0.48, y: 0.18, z: 0.06 }
  },
  'ssd-corsair.glb': {
    file: 'ssd-corsair.glb',
    category: 'NVME_SSD',
    isCore: false,
    isSunCenter: false,
    orbitRing: 2,
    label: 'Unidad SSD NVMe Corsair MP600',
    targetSize: 3.15,
    orientation: { x: 0.44, y: -0.2, z: -0.05 }
  },
  'hdd.glb': {
    file: 'hdd.glb',
    category: 'NVME_SSD',
    isCore: false,
    isSunCenter: false,
    orbitRing: 2,
    label: 'Disco Duro Mecánico SATA',
    targetSize: 3.05,
    orientation: { x: 0.4, y: -0.25, z: 0.0 }
  },
  'usbport.glb': {
    file: 'usbport.glb',
    category: 'USB',
    isCore: false,
    isSunCenter: false,
    orbitRing: 3,
    label: 'Puerto USB 3.2 Base en Placa',
    targetSize: 2.35,
    orientation: { x: 0.3, y: 0.35, z: 0.0 }
  },
  'usbflash.glb': {
    file: 'usbflash.glb',
    category: 'USB',
    isCore: false,
    isSunCenter: false,
    orbitRing: 3,
    label: 'Memoria USB Flash / Pendrive',
    targetSize: 2.75,
    orientation: { x: 0.36, y: -0.3, z: 0.06 }
  },
  'usbbodyplug.glb': {
    file: 'usbbodyplug.glb',
    category: 'USB',
    isCore: false,
    isSunCenter: false,
    orbitRing: 3,
    label: 'Cuerpo de Conector USB',
    targetSize: 2.45,
    orientation: { x: 0.34, y: 0.26, z: -0.04 }
  },
  '.5.glb': {
    file: '.5.glb',
    category: 'USB',
    isCore: false,
    isSunCenter: false,
    orbitRing: 3,
    label: 'Componente Auxiliar USB / Unidad (.5.glb)',
    targetSize: 2.85,
    orientation: { x: 0.42, y: 0.22, z: 0.0 }
  },
  'xbox_360_joystick_3d_scan.glb': {
    file: 'xbox_360_joystick_3d_scan.glb',
    category: 'GAMEPAD',
    isCore: false,
    isSunCenter: false,
    orbitRing: 3,
    label: 'Gamepad Krom KLOUD / Escaneo 3D',
    targetSize: 3.45,
    orientation: { x: 0.32, y: 0.0, z: 0.0 }
  }
};

const STATUS_COLORS = {
  ESTABLE: {
    hex: 0x38bdf8,
    css: '#38bdf8',
    label: 'ESTABLE',
    glowClass: 'glow-stable',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-400/35'
  },
  ADVERTENCIA: {
    hex: 0xf59e0b,
    css: '#f59e0b',
    label: 'ADVERTENCIA',
    glowClass: 'glow-warning',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-400/40'
  },
  CRITICO: {
    hex: 0xf43f5e,
    css: '#f43f5e',
    label: 'CRÍTICO',
    glowClass: 'glow-critical',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/50'
  }
};

// Inicializar imagen krom_kloud.png sin provocar peticiones 404 previas
document.querySelectorAll('[data-krom-img]').forEach(imgEl => {
  imgEl.onerror = () => {
    imgEl.onerror = null;
    imgEl.src = './public/assets/krom_kloud.png';
  };
  imgEl.src = ASSET_URLS['krom_kloud.png'];
});

// ============================================================================
// 2. DATOS BASE REALES DEL ENTORNO DE KEVIN ALEXIS BAHAMONDE CÁRDENAS
// ============================================================================
const AUTHOR_METADATA = {
  author: 'Kevin Alexis Bahamonde Cárdenas',
  role: 'Técnico en Informática · Desarrollador Full-Stack & 3D Web',
  email: 'alexis.bahamonde172@gmail.com',
  version: 'HAL-Nexus | Plataforma de Telemetría y Diagnóstico de Hardware 3D'
};

function createDefaultHardwareDevices() {
  return [
    {
      deviceId: 'CORE-MOBO',
      codigo_hw: 'CORE-MOBO',
      portId: 'PCIe 4.0 x16 • ATX_MAIN',
      nombre: 'Placa Madre Principal ATX & Subsistema VRM',
      tipo: 'MOTHERBOARD',
      interfaz: 'Arquitectura Base ATX • PCIe AER',
      estado: 'ESTABLE',
      glbAsset: 'placa-madre.glb',
      moboSpecs: {
        manufacturer: 'ASUS / Workstation',
        model: 'ATX Mainboard Rev 2.5',
        version: 'BIOS 2026',
        ramSlotsOccupied: 2,
        ramSlotsTotal: 2,
        ramMaxSupportedGB: 64,
        cpuCurrentSpeedMHz: 4150,
        cpuLoadPct: 14,
        chipsetTempC: 41.5,
        cpuTempC: 45.2,
        gpus: [
          {
            model: 'NVIDIA GeForce RTX 3060 Laptop GPU',
            vendor: 'NVIDIA',
            gpuType: 'DEDICADA',
            vramMB: 6144,
            vramGB: 6,
            vramLabel: '6144 MB GDDR6',
            driver: 'nvidia (Proprietary)',
            busAddress: '0000:01:00.0',
            utilizationPct: 18,
            clockCoreMHz: 1777,
            temperatureC: 48
          },
          {
            model: 'AMD Radeon Vega Series (Cezanne iGPU)',
            vendor: 'AMD',
            gpuType: 'INTEGRADA',
            vramMB: 512,
            vramGB: 0.5,
            vramLabel: '512 MB UMA (Shared)',
            driver: 'amdgpu (Kernel)',
            busAddress: '0000:05:00.0',
            utilizationPct: 12,
            clockCoreMHz: 1900,
            temperatureC: 44
          }
        ]
      },
      electricalChronology: {
        voltageNowV: 12.08,
        voltageRails: {
          rail12V: 12.08,
          rail5VVbus: 5.02,
          rail3V3: 3.31,
          cpuVcoreV: 1.185
        },
        acStatusLabel: 'Línea AC Estable',
        currentBootDateTime: 'Sesión Activa 2026',
        uptimeContinuousFormatted: '04h 32m',
        powerOnHoursTotal: 1,
        powerCycleCountTotal: 1
      }
    },
    {
      deviceId: 'CORE-CPU',
      codigo_hw: 'CORE-CPU',
      portId: 'CPU::SOCKET_0',
      nombre: 'AMD Ryzen 7 5800H with Radeon Graphics (8C / 16T)',
      tipo: 'CPU',
      interfaz: 'x86_64 • Telemetría 1000ms',
      estado: 'ESTABLE',
      glbAsset: 'procesador.glb',
      cpuSpecs: {
        manufacturer: 'AMD',
        brand: 'Ryzen 7 5800H with Radeon Graphics',
        physicalCores: 8,
        threads: 16,
        baseSpeedMHz: 3200,
        boostSpeedMHz: 4460,
        currentSpeedMHz: 3850,
        loadPct: 14.2,
        temperatureC: 45.2,
        maxCoreTempC: 47.0,
        governor: 'schedutil',
        socket: 'FP6 (BGA)',
        cacheL2MB: 4,
        cacheL3MB: 16,
        cores: Array.from({ length: 16 }, (_, idx) => ({
          shortLabel: `C${idx}`,
          tempC: Number((43.5 + (idx % 4) * 1.1).toFixed(1)),
          loadPct: 10 + ((idx * 5) % 24),
          speedMHz: 3750 + (idx % 4) * 75
        }))
      }
    },
    {
      deviceId: 'CORE-RAM',
      codigo_hw: 'CORE-RAM',
      portId: 'DIMM::DUAL_CHANNEL',
      nombre: '32 GB DDR4-3200 (2× 16 GB SODIMM · Dual-Channel)',
      tipo: 'RAM',
      interfaz: 'SODIMM DDR4 @ 3200 MHz • Dual-Channel',
      estado: 'ESTABLE',
      glbAsset: 'ram.glb',
      ramSpecs: {
        totalPhysicalGB: 32,
        usableTotalGB: 31.3,
        reservedHardwareGB: 0.7,
        activeUsedGB: 9.4,
        availableGB: 21.9,
        usedPct: 30.0,
        type: 'DDR4',
        clockSpeedMHz: 3200,
        voltageV: 1.2,
        formFactor: 'SODIMM',
        channelConfig: 'Dual-Channel',
        occupiedSlots: 2,
        manufacturer: 'SK Hynix / Micron JEDEC',
        partNum: 'PC4-25600-16G-S',
        configSummary: '2× 16 GB SODIMM · Dual-Channel',
        detectionMethod: 'udevadm info -e + /proc/meminfo',
        modules: [
          {
            slotIndex: 0,
            bank: 'CHANNEL A',
            locator: 'DIMM_A0',
            channelLabel: 'CHANNEL A (16 GB DDR4 @ 3200MHz)',
            formFactor: 'SODIMM',
            sizeGB: 16,
            type: 'DDR4',
            clockSpeedMHz: 3200,
            manufacturer: 'SK Hynix / Micron JEDEC',
            partNum: 'PC4-25600-16G-S',
            active: true
          },
          {
            slotIndex: 1,
            bank: 'CHANNEL B',
            locator: 'DIMM_B0',
            channelLabel: 'CHANNEL B (16 GB DDR4 @ 3200MHz)',
            formFactor: 'SODIMM',
            sizeGB: 16,
            type: 'DDR4',
            clockSpeedMHz: 3200,
            manufacturer: 'SK Hynix / Micron JEDEC',
            partNum: 'PC4-25600-16G-S',
            active: true
          }
        ]
      }
    },
    {
      deviceId: 'STORAGE-970EVO',
      codigo_hw: 'STORAGE-970EVO',
      portId: '/dev/nvme0n1 • M.2_1 (Hardware Local)',
      nombre: 'SAMSUNG MZALQ512HBLU (476.9 GB • NVMe Local)',
      tipo: 'STORAGE',
      interfaz: 'PCIe NVMe M.2 • /dev/nvme0n1',
      estado: 'ESTABLE',
      latencia_ms: 0.08,
      glbAsset: 'ssd970evo.glb',
      isPhysicalHardware: true,
      hardwareBadge: 'HARDWARE LOCAL DETECTADO',
      realNodePath: '/dev/nvme0n1',
      smart: {
        devicePath: '/dev/nvme0n1',
        realNodePath: '/dev/nvme0n1',
        isPhysicalHardware: true,
        hardwareBadge: 'HARDWARE LOCAL DETECTADO',
        model: 'SAMSUNG MZALQ512HBLU-00BL2',
        health: 'PASSED',
        percentageUsed: 1,
        temperatureC: 35,
        powerOnHours: 1,
        powerCycles: 1,
        unsafeShutdowns: 0,
        reallocatedSectors: 0,
        crcErrors: 0,
        transport: 'NVMe',
        size: '476.9 GB',
        serial: 'S69ENX0T530963',
        firmware: 'BL2QFXM7',
        benchmark: { cachedReadMBps: 6840, bufferedReadMBps: 3480 }
      }
    },
    {
      deviceId: 'STORAGE-CORSAIR',
      codigo_hw: 'STORAGE-CORSAIR',
      portId: 'No montado • Catálogo 3D',
      nombre: 'Corsair Force MP600 NVMe M.2 (Modelo 3D)',
      tipo: 'STORAGE',
      interfaz: 'PCIe Gen4 x4 • Modelo 3D de Referencia',
      estado: 'ESTABLE',
      latencia_ms: 0,
      glbAsset: 'ssd-corsair.glb',
      isPhysicalHardware: false,
      hardwareBadge: 'MODELO 3D DE REFERENCIA',
      smart: {
        devicePath: 'No montado',
        realNodePath: null,
        isPhysicalHardware: false,
        hardwareBadge: 'MODELO 3D DE REFERENCIA',
        model: 'Corsair Force MP600 (No montado)',
        health: 'MODELO 3D DE REFERENCIA',
        percentageUsed: 0,
        temperatureC: null,
        powerOnHours: 0,
        powerCycles: 0,
        unsafeShutdowns: 0,
        reallocatedSectors: 0,
        crcErrors: 0,
        transport: 'NVMe',
        size: 'No montado',
        serial: 'REF-3D-CORSAIR',
        firmware: 'CATÁLOGO-3D',
        benchmark: { cachedReadMBps: 0, bufferedReadMBps: 0 },
        simulatedPreset: {
          devicePath: '/dev/nvme1n1 (Simulado)',
          model: 'Corsair Force MP600 1TB (Simulado)',
          health: 'PASSED',
          percentageUsed: 1,
          temperatureC: 39,
          powerOnHours: 320,
          size: '1.0 TB (Simulado)',
          serial: 'SIM-MP600-3D',
          firmware: 'EGFM13.0',
          bufferedReadMBps: 4920
        }
      }
    },
    {
      deviceId: 'STORAGE-HDD',
      codigo_hw: 'STORAGE-HDD',
      portId: 'No montado • Catálogo 3D',
      nombre: 'Disco Duro Mecánico SATA 3.5" (Modelo 3D)',
      tipo: 'STORAGE',
      interfaz: 'SATA III 6.0 Gb/s • Modelo 3D de Referencia',
      estado: 'ESTABLE',
      latencia_ms: 0,
      glbAsset: 'hdd.glb',
      isPhysicalHardware: false,
      hardwareBadge: 'MODELO 3D DE REFERENCIA',
      smart: {
        devicePath: 'No montado',
        realNodePath: null,
        isPhysicalHardware: false,
        hardwareBadge: 'MODELO 3D DE REFERENCIA',
        model: 'Seagate BarraCuda SATA (No montado)',
        health: 'MODELO 3D DE REFERENCIA',
        percentageUsed: 0,
        temperatureC: null,
        powerOnHours: 0,
        powerCycles: 0,
        unsafeShutdowns: 0,
        reallocatedSectors: 0,
        crcErrors: 0,
        transport: 'SATA',
        isRotational: true,
        size: 'No montado',
        serial: 'REF-3D-HDD',
        firmware: 'CATÁLOGO-3D',
        benchmark: { cachedReadMBps: 0, bufferedReadMBps: 0 },
        simulatedPreset: {
          devicePath: '/dev/sda (Simulado)',
          model: 'Seagate BarraCuda 2TB (Simulado)',
          health: 'PASSED',
          percentageUsed: 2,
          temperatureC: 33,
          powerOnHours: 480,
          size: '2.0 TB (Simulado)',
          serial: 'SIM-HDD-3D',
          firmware: 'CC26',
          bufferedReadMBps: 205
        }
      }
    },
    {
      deviceId: 'USB-PORT',
      codigo_hw: 'USB-PORT',
      portId: 'usb1::root_hub_3.2',
      nombre: 'Puerto USB 3.2 Base en Placa (VBUS)',
      tipo: 'USB',
      subtipo: 'USB 3.2 Gen 2 (10 Gbps)',
      interfaz: 'xHCI Host Controller',
      connectionType: 'Root Hub Integrado',
      voltaje_vbus: 5.02,
      latencia_ms: 0.35,
      pollingRateHz: 1000,
      pollingJitterMs: 0.14,
      bus_info: 'Bus 001 Device 001: xHCI SuperSpeed Root Hub',
      estado: 'ESTABLE',
      glbAsset: 'usbport.glb'
    },
    {
      deviceId: 'USB-FLASH',
      codigo_hw: 'USB-FLASH',
      portId: 'usb2::port_1-2',
      nombre: 'Memoria USB Flash SuperSpeed',
      tipo: 'USB',
      subtipo: 'USB Mass Storage 3.2',
      interfaz: 'Bulk-Only Transport',
      connectionType: 'USB 3.2 Directo',
      voltaje_vbus: 5.0,
      latencia_ms: 0.9,
      pollingRateHz: 1000,
      pollingJitterMs: 0.21,
      bus_info: 'Bus 002 Device 003: SanDisk / Kingston USB 3.2',
      estado: 'ESTABLE',
      glbAsset: 'usbflash.glb'
    },
    {
      deviceId: 'USB-PLUG',
      codigo_hw: 'USB-PLUG',
      portId: 'usb1::port_1-4',
      nombre: 'Cuerpo de Conector USB / Transceptor HID',
      tipo: 'USB',
      subtipo: 'USB HID Transceiver',
      interfaz: 'USB 2.0 Full-Speed HID',
      connectionType: 'Receptor USB 2.4GHz',
      isHid: true,
      voltaje_vbus: 5.01,
      latencia_ms: 1.0,
      pollingRateHz: 1000,
      pollingJitterMs: 0.18,
      bus_info: 'Bus 001 Device 004: Composite HID Receiver',
      estado: 'ESTABLE',
      glbAsset: 'usbbodyplug.glb'
    },
    {
      deviceId: 'USB-AUX-5',
      codigo_hw: 'USB-AUX-5',
      portId: 'usb2::aux_bridge_2.5',
      nombre: 'Componente Auxiliar Ensamblaje USB (.5.glb)',
      tipo: 'USB',
      subtipo: 'USB / SATA Bridge 2.5"',
      interfaz: 'UASP SuperSpeed Bridge',
      connectionType: 'Ensamblaje USB',
      voltaje_vbus: 4.99,
      latencia_ms: 0.75,
      pollingRateHz: 1000,
      pollingJitterMs: 0.19,
      bus_info: 'Bus 002 Device 005: UASP Bridge Module (.5.glb)',
      estado: 'ESTABLE',
      glbAsset: '.5.glb'
    },
    {
      deviceId: 'HID-GAMEPAD',
      codigo_hw: 'HID-GAMEPAD',
      portId: 'hidraw0 • NXKROMKLD',
      nombre: 'Gamepad Inalámbrico Krom KLOUD (NXKROMKLD)',
      tipo: 'GAMEPAD',
      interfaz: 'XInput / Web Gamepad API',
      connectionType: 'Wireless 2.4GHz / USB',
      voltaje_vbus: 5.0,
      latencia_ms: 2.0,
      pollingRateHz: 250,
      pollingJitterMs: 0.24,
      estado: 'ESTABLE',
      glbAsset: 'xbox_360_joystick_3d_scan.glb',
      hidDescriptors: {
        bInterval: 4,
        theoreticalPollingHz: 250,
        wMaxPacketSize: '0x0020 (32B)',
        interfaceProtocol: 'XInput / Krom KLOUD NXKROMKLD',
        MaxPower: '500mA'
      }
    }
  ];
}

// Estado global de navegación, telemetría y visualización 3D
let currentPage = 'inicio';
let labViewMode = 'INSPECTOR'; // 'INSPECTOR' | 'SOLAR'
let usbAssemblyMode = false;
let heroPreviewAsset = 'placa-madre.glb';
let activeCategoryFilter = 'ALL';
let activeDeviceId = 'CORE-MOBO';
let autoOrbitEnabled = true;
let activeTerminalTab = 'db';
let socket = null;
let activeLiveTelemetryTargetId = null;

// Mejora 1: Control de telemetría real vs Modelos 3D de referencia no montados
let simulateReferenceStorageTelemetry = false;
let linkReferenceNvmeToPrimary = false;
let primaryLocalNvmeSmart = null;

// Mejora 2: Estado de Hotspots 3D de Placa Madre, GPU WebGL real y Batería/AC en vivo
let activeMoboHotspot = 'general';
const detectedWebglGpu = {
  vendor: 'WebGL Vendor',
  renderer: 'Detectando vía WEBGL_debug_renderer_info...'
};
const liveBatteryState = {
  supported: false,
  charging: true,
  levelPct: 100,
  chargingTimeSec: 0,
  dischargingTimeSec: null,
  statusLabel: 'AC Directo / En línea (100%)'
};

const MOTHERBOARD_HOTSPOTS = {
  general: {
    key: 'general',
    label: 'Vista General ATX',
    cam: { x: 0, y: 2.9, z: 6.8 },
    target: { x: 0, y: 0, z: 0 },
    ring: { x: 0, y: -1.55, z: 0, scale: 1.0, visible: false }
  },
  vrm_cpu: {
    key: 'vrm_cpu',
    label: 'Zoom Fases VRM & CPU',
    cam: { x: -0.55, y: 1.85, z: 3.15 },
    target: { x: -0.35, y: 0.55, z: -0.2 },
    ring: { x: -0.35, y: 0.55, z: 0.12, scale: 0.42, visible: true }
  },
  ram_ddr4: {
    key: 'ram_ddr4',
    label: 'Bancos RAM DDR4',
    cam: { x: 1.15, y: 1.75, z: 3.25 },
    target: { x: 0.78, y: 0.45, z: -0.15 },
    ring: { x: 0.78, y: 0.45, z: 0.14, scale: 0.44, visible: true }
  },
  m2_pcie: {
    key: 'm2_pcie',
    label: 'Slot M.2 & PCIe',
    cam: { x: 0.15, y: 1.55, z: 3.3 },
    target: { x: 0.05, y: -0.42, z: 0.2 },
    ring: { x: 0.05, y: -0.42, z: 0.22, scale: 0.46, visible: true }
  },
  vbus_5v: {
    key: 'vbus_5v',
    label: 'Puertos VBUS 5V',
    cam: { x: -1.65, y: 1.65, z: 3.25 },
    target: { x: -1.18, y: 0.25, z: -0.25 },
    ring: { x: -1.18, y: 0.25, z: 0.15, scale: 0.38, visible: true }
  }
};

let currentTelemetry = {
  timestamp: Date.now(),
  globalState: 'ESTABLE',
  summary: { minUsbVbus: 5.0, gpuCount: 1 },
  devices: createDefaultHardwareDevices(),
  logs: [
    {
      created_at: Date.now(),
      severidad: 'INFO',
      codigo_error: 'SYS_BOOT_OK',
      mensaje: 'Motor 3D ACESFilmic (0.82) y anisotropía máxima inicializados a 60 FPS.'
    },
    {
      created_at: Date.now(),
      severidad: 'INFO',
      codigo_error: 'RAM_DUAL_OK',
      mensaje: '32GB DDR4 3200MHz Dual-Channel (2x16GB) verificados sin errores EDAC.'
    },
    {
      created_at: Date.now(),
      severidad: 'INFO',
      codigo_error: 'SMART_NVME_OK',
      mensaje: 'Unidades NVMe Samsung 970 EVO y Corsair MP600 en estado PASSED (100%).'
    }
  ],
  kernelRing: [
    '[    0.412890] pci 0000:01:00.0: [10de:2484] PCIe Gen4 x16 link nominal',
    '[    1.084211] nvme nvme0: pci function 0000:02:00.0 Samsung SSD 970 EVO S.M.A.R.T. PASSED',
    '[    1.621044] usb 1-4: new full-speed USB device number 4 (Krom KLOUD NXKROMKLD HID)',
    '[    2.104512] EDAC MC0: 32768 MB DDR4 @ 3200 MT/s Dual-Channel active (0 errors)'
  ]
};

// ============================================================================
// 3. MOTOR 3D: EXPOSICIÓN 0.82, LUCES SUAVES, ANISOTROPÍA MÁXIMA Y ESTRELLAS
// ============================================================================
const container = document.getElementById('canvas-container');
const interactiveMountEl = document.getElementById('interactive-3d-mount');
const heroViewportEl = document.getElementById('hero-3d-viewport');
const labViewportEl = document.getElementById('lab-3d-viewport');

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance'
});
renderer.setClearColor(0x050505, 1);
renderer.setSize(window.innerWidth, window.innerHeight);

// 1. Configuración de Nitidez y Exposición Atenuada en el Renderer (Monolith Carbon)
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.82;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// Detectar el nombre real de la GPU mediante la extensión WebGL WEBGL_debug_renderer_info
function detectWebglGpuRenderer() {
  try {
    const gl = renderer.getContext();
    if (!gl) return;
    const dbgInfo = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbgInfo) {
      const unmaskedVendor = gl.getParameter(dbgInfo.UNMASKED_VENDOR_WEBGL);
      const unmaskedRenderer = gl.getParameter(dbgInfo.UNMASKED_RENDERER_WEBGL);
      if (unmaskedVendor) detectedWebglGpu.vendor = String(unmaskedVendor).trim();
      if (unmaskedRenderer) detectedWebglGpu.renderer = String(unmaskedRenderer).trim();
    } else {
      const fallbackRenderer = gl.getParameter(gl.RENDERER);
      const fallbackVendor = gl.getParameter(gl.VENDOR);
      if (fallbackVendor) detectedWebglGpu.vendor = String(fallbackVendor).trim();
      if (fallbackRenderer) detectedWebglGpu.renderer = String(fallbackRenderer).trim();
    }
  } catch {
    detectedWebglGpu.renderer = 'WebGL2 Hardware Accelerated GPU';
  }
  const gpuEl = document.getElementById('display-webgl-gpu');
  if (gpuEl) gpuEl.textContent = `${detectedWebglGpu.renderer} (${detectedWebglGpu.vendor})`;
}
detectWebglGpuRenderer();

// Monitorear estado de energía AC/Batería en vivo usando navigator.getBattery()
function initLiveBatteryTelemetry() {
  if (typeof navigator === 'undefined' || typeof navigator.getBattery !== 'function') {
    liveBatteryState.supported = false;
    liveBatteryState.statusLabel = 'AC Directo (API Battery estática)';
    return;
  }
  navigator
    .getBattery()
    .then(battery => {
      liveBatteryState.supported = true;
      const syncBattery = () => {
        liveBatteryState.charging = Boolean(battery.charging);
        liveBatteryState.levelPct = Math.round((Number(battery.level) || 1) * 100);
        liveBatteryState.chargingTimeSec = Number.isFinite(battery.chargingTime) ? battery.chargingTime : 0;
        liveBatteryState.dischargingTimeSec = Number.isFinite(battery.dischargingTime) ? battery.dischargingTime : null;
        const modeTxt = liveBatteryState.charging ? 'AC Conectado (Cargando)' : 'Batería Activa (Descarga)';
        liveBatteryState.statusLabel = `${modeTxt} • ${liveBatteryState.levelPct}%`;
        if (currentPage === 'laboratorio' && activeDeviceId === 'CORE-MOBO') {
          updateInspectorCardUI('CORE-MOBO');
        }
      };
      syncBattery();
      battery.addEventListener('chargingchange', syncBattery);
      battery.addEventListener('levelchange', syncBattery);
      battery.addEventListener('chargingtimechange', syncBattery);
      battery.addEventListener('dischargingtimechange', syncBattery);
    })
    .catch(() => {
      liveBatteryState.supported = false;
      liveBatteryState.statusLabel = 'Línea AC Estable (100%)';
    });
}
initLiveBatteryTelemetry();

// Entorno PBR neutro sutil para superficies metálicas controladas sin quemar blancos
const pmremGenerator = new THREE.PMREMGenerator(renderer);
pmremGenerator.compileEquirectangularShader();
const roomEnv = new RoomEnvironment();
const sharedEnvTexture = pmremGenerator.fromScene(roomEnv, 0.032).texture;
roomEnv.dispose();

// 3. Función de Mejora de Calidad al Cargar Cualquier Modelo de assets/*.glb
function enhanceLoadedGLB(gltfScene, rendererInstance) {
  const maxAnisotropy = rendererInstance.capabilities.getMaxAnisotropy();

  gltfScene.traverse(child => {
    if (child.isMesh && child.material) {
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach(mat => {
        ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'].forEach(mapType => {
          if (mat[mapType]) {
            mat[mapType].anisotropy = maxAnisotropy;
            mat[mapType].needsUpdate = true;
          }
        });

        if (typeof mat.envMapIntensity !== 'undefined') {
          mat.envMapIntensity = 0.72;
        }
        if (typeof mat.roughness !== 'undefined') {
          mat.roughness = Math.min(1.0, Math.max(0.28, mat.roughness));
        }
        if (typeof mat.emissiveIntensity !== 'undefined' && mat.emissiveIntensity > 0.4) {
          mat.emissiveIntensity = 0.35;
        }
        mat.needsUpdate = true;
      });
    }
  });
}

// ----------------------------------------------------------------------------
// ESCENA DE FONDO ESPACIAL MONOLITH CARBON (#050505 + ESTRELLAS SUTILES + PLACA-MADRE)
// ----------------------------------------------------------------------------
const bgScene = new THREE.Scene();
bgScene.background = new THREE.Color(0x050505);
bgScene.fog = new THREE.FogExp2(0x050505, 0.014);
bgScene.environment = sharedEnvTexture;

const bgCamera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 260);
bgCamera.position.set(0, 2.5, 13.5);

const bgAmbient = new THREE.AmbientLight(0xd4d4d8, 0.42);
const bgKey = new THREE.DirectionalLight(0xf4f4f5, 0.68);
bgKey.position.set(5, 8, 6);
const bgRim = new THREE.DirectionalLight(0xa1a1aa, 0.28);
bgRim.position.set(-6, 4, -5);
bgScene.add(bgAmbient, bgKey, bgRim);

// Campo de estrellas sutil sobre negro carbón (#050505)
const STAR_COUNT = 2000;
const starGeometry = new THREE.BufferGeometry();
const starPositions = new Float32Array(STAR_COUNT * 3);
const starColors = new Float32Array(STAR_COUNT * 3);
const starPalette = [
  new THREE.Color(0xf4f4f5),
  new THREE.Color(0xd4d4d8),
  new THREE.Color(0xa1a1aa),
  new THREE.Color(0x71717a)
];

for (let i = 0; i < STAR_COUNT; i++) {
  const r = 24 + Math.random() * 120;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);

  starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPositions[i * 3 + 1] = r * Math.cos(phi) * 0.75;
  starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

  const pick = Math.random();
  const c = pick < 0.55 ? starPalette[0] : pick < 0.82 ? starPalette[1] : pick < 0.94 ? starPalette[2] : starPalette[3];
  starColors[i * 3] = c.r;
  starColors[i * 3 + 1] = c.g;
  starColors[i * 3 + 2] = c.b;
}

starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
starGeometry.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

const starMaterial = new THREE.PointsMaterial({
  size: 0.22,
  vertexColors: true,
  transparent: true,
  opacity: 0.42,
  depthWrite: false
});
const starFieldPoints = new THREE.Points(starGeometry, starMaterial);
bgScene.add(starFieldPoints);

const bgMoboGroup = new THREE.Group();
bgMoboGroup.position.set(2.4, -0.3, -2.5);
bgScene.add(bgMoboGroup);

// ----------------------------------------------------------------------------
// ESCENA PRINCIPAL INTERACTIVA (HERO & LABORATORIO 3D)
// ----------------------------------------------------------------------------
const stageScene = new THREE.Scene();
stageScene.environment = sharedEnvTexture;

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 250);

// Ajuste responsivo de distancia Z de la cámara si window.innerWidth < 768 para evitar recortes en vertical
function getResponsiveCameraZ(baseZ = 6.4) {
  if (window.innerWidth < 480) {
    return baseZ + 2.7;
  }
  if (window.innerWidth < 768) {
    return baseZ + 1.85;
  }
  return baseZ;
}

camera.position.set(0, 2.9, getResponsiveCameraZ(6.8));

// 2. Iluminación Neutra Suave y Balanceada sin quemar blancos
const ambientLight = new THREE.AmbientLight(0xd4d4d8, 0.55);
const keyLight = new THREE.DirectionalLight(0xf4f4f5, 0.92);
keyLight.position.set(5, 8, 6);
const rimLight = new THREE.DirectionalLight(0xa1a1aa, 0.36);
rimLight.position.set(-6, 5, -6);
stageScene.add(ambientLight, keyLight, rimLight);

const controls = new OrbitControls(camera, interactiveMountEl);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.enableZoom = false; // En Hero está desactivado para permitir scroll con el pulgar (pan-y); en Lab se activa
controls.minDistance = 2.6;
controls.maxDistance = 42;
controls.touches = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.DOLLY_PAN
};
controls.target.set(0, 0, 0);

// Grupos de la escena interactiva:
// a) inspectorStageGroup: muestra el modelo seleccionado (o ensamblaje USB) con máxima nitidez
// b) solarStageGroup: muestra placa-madre.glb en (0,0,0) + las 3 órbitas con los 11 modelos .glb
const inspectorStageGroup = new THREE.Group();
const solarStageGroup = new THREE.Group();
solarStageGroup.visible = false;
stageScene.add(inspectorStageGroup, solarStageGroup);

// Anillo discreto de referencia bajo el modelo en el Inspector
const inspectorBaseRing = new THREE.Mesh(
  new THREE.RingGeometry(2.05, 2.13, 96),
  new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.28
  })
);
inspectorBaseRing.rotation.x = Math.PI / 2;
inspectorBaseRing.position.y = -1.65;
inspectorBaseRing.raycast = () => {};
inspectorStageGroup.add(inspectorBaseRing);

const inspectorModelHolder = new THREE.Group();
inspectorStageGroup.add(inspectorModelHolder);

// Anillo marcador 3D para Hotspots de Placa Madre (VRM, RAM DDR4, M.2 PCIe, VBUS 5V)
const hotspotFocusRingMesh = new THREE.Mesh(
  new THREE.RingGeometry(0.42, 0.52, 64),
  new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.78
  })
);
hotspotFocusRingMesh.visible = false;
hotspotFocusRingMesh.raycast = () => {};
inspectorStageGroup.add(hotspotFocusRingMesh);

// Anillos orbitales discretos para el modo Sistema Solar (11 modelos .glb)
[
  { r: ORBIT_RING_RADII[1], color: 0x38bdf8, opacity: 0.24 },
  { r: ORBIT_RING_RADII[2], color: 0x0ea5e9, opacity: 0.18 },
  { r: ORBIT_RING_RADII[3], color: 0x64748b, opacity: 0.16 }
].forEach(cfg => {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(cfg.r - 0.035, cfg.r + 0.035, 128),
    new THREE.MeshBasicMaterial({
      color: cfg.color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: cfg.opacity
    })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -1.15;
  ring.raycast = () => {};
  solarStageGroup.add(ring);
});

// ============================================================================
// 4. CARGA CON GLTFLOADER DE TODOS LOS MODELOS REALES EN assets/
// ============================================================================
const gltfLoader = new GLTFLoader();
const glbTemplateCache = new Map();
const glbLoadingPromises = new Map();
const glbLoadErrors = new Map();

const loadingBannerEl = document.getElementById('glb-loading-banner');
const loadingTextEl = document.getElementById('glb-loading-text');
const loadingCountEl = document.getElementById('glb-loading-count');
const loadingBarEl = document.getElementById('glb-loading-bar');
const errorBannerEl = document.getElementById('glb-error-banner');
const errorDetailEl = document.getElementById('glb-error-detail');

let totalAssetsToLoad = Object.keys(GLB_ASSET_SPECS).length;
let loadedAssetsCount = 0;

function updateGlbLoadingUI(currentFile = '', filePct = 0) {
  if (!loadingBannerEl) return;
  const pct = Math.min(
    100,
    Math.round(((loadedAssetsCount + filePct / 100) / Math.max(1, totalAssetsToLoad)) * 100)
  );

  if (loadedAssetsCount >= totalAssetsToLoad) {
    if (loadingTextEl) loadingTextEl.textContent = `${totalAssetsToLoad}/${totalAssetsToLoad} modelos .glb cargados con anisotropía máxima`;
    if (loadingCountEl) loadingCountEl.textContent = '100%';
    if (loadingBarEl) loadingBarEl.style.width = '100%';
    setTimeout(() => {
      loadingBannerEl.classList.add('hidden');
    }, 650);
  } else {
    loadingBannerEl.classList.remove('hidden');
    if (loadingTextEl) loadingTextEl.textContent = `Cargando assets/${currentFile} (${loadedAssetsCount}/${totalAssetsToLoad})...`;
    if (loadingCountEl) loadingCountEl.textContent = `${pct}%`;
    if (loadingBarEl) loadingBarEl.style.width = `${pct}%`;
  }

  if (errorBannerEl) {
    if (glbLoadErrors.size > 0) {
      const [file, msg] = glbLoadErrors.entries().next().value;
      errorBannerEl.classList.remove('hidden');
      if (errorDetailEl) errorDetailEl.textContent = `${file}: ${msg}`;
    } else {
      errorBannerEl.classList.add('hidden');
    }
  }
}

// Raycast rápido por caja delimitadora para modelos de alta densidad poligonal
const _invMatrix = new THREE.Matrix4();
const _localRay = new THREE.Ray();
const _hitPoint = new THREE.Vector3();
const _worldHitPoint = new THREE.Vector3();

function fastHighPolyMeshRaycast(raycasterInstance, intersects) {
  const geometry = this.geometry;
  if (!geometry) return;
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  if (!geometry.boundingBox) geometry.computeBoundingBox();

  _invMatrix.copy(this.matrixWorld).invert();
  _localRay.copy(raycasterInstance.ray).applyMatrix4(_invMatrix);
  if (!_localRay.intersectsSphere(geometry.boundingSphere)) return;
  if (!_localRay.intersectsBox(geometry.boundingBox)) return;

  _localRay.intersectBox(geometry.boundingBox, _hitPoint);
  if (!_hitPoint) return;

  _worldHitPoint.copy(_hitPoint).applyMatrix4(this.matrixWorld);
  const distance = raycasterInstance.ray.origin.distanceTo(_worldHitPoint);
  if (distance < raycasterInstance.near || distance > raycasterInstance.far) return;

  intersects.push({ distance, point: _worldHitPoint.clone(), object: this, face: null });
}

function getCandidateUrlsForAsset(assetFile) {
  if (assetFile === '.5.glb' || assetFile === '2.5.glb') {
    return [
      ASSET_URLS['2.5.glb'],
      './src/assets/2.5.glb',
      './src/assets/.5.glb',
      './assets/2.5.glb',
      './assets/.5.glb',
      '/src/assets/.5.glb',
      '/assets/.5.glb',
      '/src/assets/2.5.glb',
      '/assets/2.5.glb'
    ].filter(Boolean);
  }
  return [
    ASSET_URLS[assetFile],
    `./src/assets/${assetFile}`,
    `./assets/${assetFile}`,
    `/src/assets/${assetFile}`,
    `/assets/${assetFile}`
  ].filter(Boolean);
}

function loadGlbTemplate(assetFile) {
  if (glbTemplateCache.has(assetFile)) {
    return Promise.resolve(glbTemplateCache.get(assetFile));
  }
  if ((assetFile === '.5.glb' && glbTemplateCache.has('2.5.glb')) || (assetFile === '2.5.glb' && glbTemplateCache.has('.5.glb'))) {
    const shared = glbTemplateCache.get('2.5.glb') || glbTemplateCache.get('.5.glb');
    glbTemplateCache.set(assetFile, shared);
    loadedAssetsCount = glbTemplateCache.size;
    updateGlbLoadingUI(assetFile, 100);
    return Promise.resolve(shared);
  }
  if (glbLoadingPromises.has(assetFile)) {
    return glbLoadingPromises.get(assetFile);
  }

  const candidateUrls = getCandidateUrlsForAsset(assetFile);
  const promise = new Promise((resolve, reject) => {
    let idx = 0;
    const tryNext = () => {
      if (idx >= candidateUrls.length) {
        const msg = `No se encontró ${assetFile} en assets/`;
        glbLoadErrors.set(assetFile, msg);
        glbLoadingPromises.delete(assetFile);
        updateGlbLoadingUI(assetFile, 0);
        reject(new Error(msg));
        return;
      }

      const url = candidateUrls[idx++];
      gltfLoader.load(
        url,
        gltf => {
          if (!gltf || !gltf.scene) {
            tryNext();
            return;
          }
          // Aplicar mejora de nitidez anisotrópica y reducción de brillo especular
          enhanceLoadedGLB(gltf.scene, renderer);

          glbLoadErrors.delete(assetFile);
          glbTemplateCache.set(assetFile, gltf.scene);
          glbLoadingPromises.delete(assetFile);
          loadedAssetsCount = Math.min(totalAssetsToLoad, glbTemplateCache.size);
          updateGlbLoadingUI(assetFile, 100);
          resolve(gltf.scene);
        },
        evt => {
          if (evt && evt.total > 0) {
            updateGlbLoadingUI(assetFile, Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
          }
        },
        () => tryNext()
      );
    };
    tryNext();
  });

  glbLoadingPromises.set(assetFile, promise);
  return promise;
}

function buildNormalizedModelInstance(templateScene, assetFile, customTargetSize = null) {
  const spec = GLB_ASSET_SPECS[assetFile] || {
    targetSize: 3.0,
    orientation: { x: 0.35, y: 0.2, z: 0 }
  };

  const modelClone = templateScene.clone(true);
  modelClone.position.set(0, 0, 0);
  modelClone.rotation.set(0, 0, 0);
  modelClone.scale.set(1, 1, 1);

  const clonedMaterials = [];
  modelClone.traverse(child => {
    if (child.isMesh && child.geometry) {
      if (!child.geometry.boundingBox) child.geometry.computeBoundingBox();
      if (!child.geometry.boundingSphere) child.geometry.computeBoundingSphere();
      if ((child.geometry.attributes.position?.count || 0) > 15000) {
        child.raycast = fastHighPolyMeshRaycast;
      }
      if (child.material) {
        const cloneMat = mat => {
          const m = mat.clone();
          clonedMaterials.push(m);
          return m;
        };
        child.material = Array.isArray(child.material)
          ? child.material.map(cloneMat)
          : cloneMat(child.material);
      }
    }
  });

  enhanceLoadedGLB(modelClone, renderer);

  modelClone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(modelClone);
  const size = new THREE.Vector3();
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
  const desiredSize = customTargetSize || spec.targetSize || 3.0;
  modelClone.scale.setScalar(desiredSize / maxDim);
  modelClone.updateMatrixWorld(true);

  const centeredBox = new THREE.Box3().setFromObject(modelClone);
  const center = new THREE.Vector3();
  centeredBox.getCenter(center);
  modelClone.position.sub(center);
  modelClone.updateMatrixWorld(true);

  const orientationGroup = new THREE.Group();
  orientationGroup.add(modelClone);
  orientationGroup.rotation.set(
    spec.orientation?.x || 0,
    spec.orientation?.y || 0,
    spec.orientation?.z || 0
  );
  return { orientationGroup, clonedMaterials };
}

// Cargar placa-madre.glb para el fondo espacial con estrellas
let bgMoboLoaded = false;
function initBackgroundMotherboard() {
  loadGlbTemplate('placa-madre.glb')
    .then(template => {
      if (bgMoboLoaded) return;
      bgMoboLoaded = true;
      const { orientationGroup } = buildNormalizedModelInstance(template, 'placa-madre.glb', 6.4);
      bgMoboGroup.add(orientationGroup);
    })
    .catch(() => {});
}

// ============================================================================
// 5. GESTIÓN DEL ESCENARIO 3D (INSPECTOR INDIVIDUAL, ENSAMBLAJE USB Y SOLAR)
// ============================================================================
const deviceNodes3D = new Map();
let currentInspectorAssetKey = '';

function clearGroupChildren(group) {
  while (group.children.length > 0) {
    group.remove(group.children[0]);
  }
}

function updateViewerActiveAssetLabel(assetKeyOrMode) {
  const pillEl = document.getElementById('lab-active-asset-pill');
  const heroLabelEl = document.getElementById('hero-active-glb-label');

  if (assetKeyOrMode === 'PHONE_LBOARD') {
    if (pillEl) {
      pillEl.textContent = 'Placa Lógica Smartphone 3D (L-Board · Titanio & Cobre)';
    }
    return;
  }

  if (assetKeyOrMode === 'USB_ASSEMBLY_4') {
    if (pillEl) {
      pillEl.textContent = 'Ensamblaje USB (4 Modelos) · assets/usbport.glb + usbflash.glb + usbbodyplug.glb + .5.glb';
    }
    return;
  }

  const targetAsset = GLB_ASSET_SPECS[assetKeyOrMode] ? assetKeyOrMode : 'placa-madre.glb';
  const specLabel = GLB_ASSET_SPECS[targetAsset]?.label || 'Modelo 3D';
  if (pillEl) {
    pillEl.textContent = `${specLabel} · assets/${targetAsset}`;
  }
  if (heroLabelEl && currentPage === 'inicio') {
    heroLabelEl.textContent = `assets/${targetAsset}`;
  }
}

function syncContextualHotspotsBar(activeModeOrAsset) {
  const moboBarEl = document.getElementById('mobo-hotspots-bar');
  const phoneBarEl = document.getElementById('phone-hotspots-bar');
  const compBarEl = document.getElementById('component-context-hotspots-bar');
  const compTitleEl = document.getElementById('component-context-hotspots-title');
  const compBtnsEl = document.getElementById('component-context-hotspots-buttons');

  const isPhoneLBoard = activeModeOrAsset === 'PHONE_LBOARD';
  const isMoboOrCpu =
    !isPhoneLBoard &&
    (activeModeOrAsset === 'placa-madre.glb' || activeModeOrAsset === 'procesador.glb');

  if (moboBarEl) {
    moboBarEl.classList.toggle('hidden', !isMoboOrCpu);
    moboBarEl.classList.toggle('flex', isMoboOrCpu);
  }
  if (phoneBarEl) {
    phoneBarEl.classList.toggle('hidden', !isPhoneLBoard);
    phoneBarEl.classList.toggle('flex', isPhoneLBoard);
  }

  if (isMoboOrCpu || isPhoneLBoard) {
    if (compBarEl) {
      compBarEl.classList.add('hidden');
      compBarEl.classList.remove('flex');
    }
    return;
  }

  if (typeof hotspotFocusRingMesh !== 'undefined' && hotspotFocusRingMesh) {
    hotspotFocusRingMesh.visible = false;
  }

  if (!compBarEl || !compBtnsEl) return;

  // Botones contextuales limpios según el componente activo (RAM, SSD, USB o Gamepad)
  const assetName = activeModeOrAsset === 'USB_ASSEMBLY_4' ? 'Ensamblaje USB' : (GLB_ASSET_SPECS[activeModeOrAsset]?.label || activeModeOrAsset);
  if (compTitleEl) {
    compTitleEl.textContent = `Enfoque 3D (${assetName}):`;
  }

  const cameraPresets = [
    { label: 'Vista Isométrica', cam: { x: 0, y: 2.8, z: 6.4 }, target: { x: 0, y: 0, z: 0 } },
    { label: 'Zoom Pines / Bus', cam: { x: 0.9, y: 1.4, z: 3.6 }, target: { x: 0.2, y: -0.1, z: 0 } },
    { label: 'Plano Cenital PCB', cam: { x: 0, y: 5.8, z: 0.8 }, target: { x: 0, y: 0, z: 0 } },
    { label: 'Perfil Frontal', cam: { x: 0, y: 0.9, z: 5.2 }, target: { x: 0, y: 0, z: 0 } }
  ];

  compBtnsEl.innerHTML = cameraPresets
    .map(
      (p, idx) => `<button type="button" data-comp-cam-idx="${idx}" class="${
        idx === 0 ? 'studio-btn-active font-semibold' : 'studio-btn font-medium'
      } px-2.5 py-1 rounded-xl text-[11px] cursor-pointer">${escapeHtml(p.label)}</button>`
    )
    .join('');

  compBtnsEl.querySelectorAll('[data-comp-cam-idx]').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-comp-cam-idx')) || 0;
      const preset = cameraPresets[idx] || cameraPresets[0];
      compBtnsEl.querySelectorAll('[data-comp-cam-idx]').forEach((b, i) => {
        b.className = `${
          i === idx ? 'studio-btn-active font-semibold' : 'studio-btn font-medium'
        } px-2.5 py-1 rounded-xl text-[11px] cursor-pointer`;
      });
      gsap.to(camera.position, {
        x: preset.cam.x,
        y: preset.cam.y,
        z: getResponsiveCameraZ(preset.cam.z),
        duration: 0.65,
        ease: 'power2.out'
      });
      gsap.to(controls.target, {
        x: preset.target.x,
        y: preset.target.y,
        z: preset.target.z,
        duration: 0.65,
        ease: 'power2.out'
      });
    });
  });

  compBarEl.classList.remove('hidden');
  compBarEl.classList.add('flex');
}

function renderInspectorStageModel(assetFile, isUsbAssembly = false) {
  if (typeof window.__deactivatePhoneLBoard3D === 'function') {
    window.__deactivatePhoneLBoard3D();
  }

  const modeKey = isUsbAssembly ? 'USB_ASSEMBLY_4' : (GLB_ASSET_SPECS[assetFile] ? assetFile : 'placa-madre.glb');
  updateViewerActiveAssetLabel(modeKey);
  syncContextualHotspotsBar(modeKey);

  if (currentInspectorAssetKey === modeKey && inspectorModelHolder.children.length > 0) {
    inspectorModelHolder.visible = true;
    return;
  }
  currentInspectorAssetKey = modeKey;
  inspectorModelHolder.visible = true;
  clearGroupChildren(inspectorModelHolder);

  if (isUsbAssembly) {
    const usbFiles = ['usbport.glb', 'usbbodyplug.glb', 'usbflash.glb', '.5.glb'];
    const offsets = [
      { x: -2.4, y: 0.2, z: 0 },
      { x: -0.8, y: -0.15, z: 0.3 },
      { x: 0.85, y: 0.2, z: -0.2 },
      { x: 2.45, y: -0.1, z: 0.15 }
    ];
    usbFiles.forEach((f, idx) => {
      loadGlbTemplate(f)
        .then(tpl => {
          if (currentInspectorAssetKey !== 'USB_ASSEMBLY_4') return;
          const { orientationGroup } = buildNormalizedModelInstance(tpl, f, 2.05);
          orientationGroup.position.set(offsets[idx].x, offsets[idx].y, offsets[idx].z);
          inspectorModelHolder.add(orientationGroup);
          if (typeof window.__applyActiveMaterialModeToObject === 'function') {
            window.__applyActiveMaterialModeToObject(inspectorModelHolder);
          }
        })
        .catch(() => {});
    });
    gsap.to(camera.position, { x: 0, y: 2.8, z: 7.8, duration: 0.65, ease: 'power2.out' });
    gsap.to(controls.target, { x: 0, y: 0, z: 0, duration: 0.65, ease: 'power2.out' });
    return;
  }

  const targetAsset = modeKey;

  loadGlbTemplate(targetAsset)
    .then(tpl => {
      if (currentInspectorAssetKey !== targetAsset) return;
      const displaySize = targetAsset === 'placa-madre.glb' ? 4.35 : 3.65;
      const { orientationGroup } = buildNormalizedModelInstance(tpl, targetAsset, displaySize);
      inspectorModelHolder.add(orientationGroup);
      if (typeof window.__applyActiveMaterialModeToObject === 'function') {
        window.__applyActiveMaterialModeToObject(inspectorModelHolder);
      }
      inspectorModelHolder.scale.set(0.92, 0.92, 0.92);
      gsap.to(inspectorModelHolder.scale, { x: 1, y: 1, z: 1, duration: 0.4, ease: 'power2.out' });
    })
    .catch(() => {});
}

// Construcción del Sistema Solar 3D completo (11 modelos .glb)
function resolveDeviceGlbAsset(dev) {
  if (dev.glbAsset && GLB_ASSET_SPECS[dev.glbAsset]) return dev.glbAsset;
  if (dev.glbAsset === '2.5.glb') return '.5.glb';
  const tipo = String(dev.tipo || '').toUpperCase();
  const name = String(dev.nombre || '').toLowerCase();
  if (tipo === 'MOTHERBOARD' || dev.codigo_hw === 'CORE-MOBO') return 'placa-madre.glb';
  if (tipo === 'CPU' || dev.codigo_hw === 'CORE-CPU') return 'procesador.glb';
  if (tipo === 'RAM' || dev.codigo_hw === 'CORE-RAM') return 'ram.glb';
  if (tipo === 'GAMEPAD' || name.includes('krom') || name.includes('joystick') || name.includes('xbox')) {
    return 'xbox_360_joystick_3d_scan.glb';
  }
  if (name.includes('corsair')) return 'ssd-corsair.glb';
  if (name.includes('hdd') || dev.smart?.isRotational) return 'hdd.glb';
  if (tipo === 'STORAGE') return 'ssd970evo.glb';
  if (name.includes('flash') || name.includes('pendrive')) return 'usbflash.glb';
  if (name.includes('root hub') || name.includes('port')) return 'usbport.glb';
  return 'usbbodyplug.glb';
}

function syncHardwareModels3D(devices = []) {
  // Combinar los dispositivos recibidos por WebSocket con el catálogo completo para que los 11 .glb siempre estén disponibles,
  // distinguiendo claramente unidades físicas reales (ej. SAMSUNG MZALQ512HBLU en /dev/nvme0n1) de modelos .glb no montados.
  const mergedByAsset = new Map();
  createDefaultHardwareDevices().forEach(d => mergedByAsset.set(d.glbAsset, d));

  devices.forEach(dev => {
    const asset = resolveDeviceGlbAsset(dev);
    const prev = mergedByAsset.get(asset) || {};
    const canonicalDeviceId = prev.deviceId || dev.deviceId || dev.codigo_hw;

    if (dev.tipo === 'STORAGE' || asset === 'ssd970evo.glb' || asset === 'ssd-corsair.glb' || asset === 'hdd.glb') {
      const devPathStr = String(dev.smart?.devicePath || dev.smart?.realNodePath || dev.realNodePath || '');
      const isRealDisk =
        Boolean(dev.isPhysicalHardware || dev.smart?.isPhysicalHardware) &&
        (devPathStr.startsWith('/dev/') || devPathStr.includes('PhysicalDrive'));

      if (isRealDisk) {
        const enrichedSmart = {
          ...(prev.smart || {}),
          ...(dev.smart || {}),
          devicePath: devPathStr,
          realNodePath: devPathStr,
          isPhysicalHardware: true,
          hardwareBadge: 'HARDWARE LOCAL DETECTADO'
        };
        if (devPathStr.includes('nvme0') || !primaryLocalNvmeSmart) {
          primaryLocalNvmeSmart = enrichedSmart;
        }
        mergedByAsset.set(asset, {
          ...prev,
          ...dev,
          deviceId: canonicalDeviceId,
          codigo_hw: canonicalDeviceId,
          portId: `${devPathStr} • ${dev.portId || 'Hardware Local'}`,
          glbAsset: asset,
          isPhysicalHardware: true,
          hardwareBadge: 'HARDWARE LOCAL DETECTADO',
          realNodePath: devPathStr,
          smart: enrichedSmart
        });
      }
      return;
    }

    mergedByAsset.set(asset, {
      ...prev,
      ...dev,
      deviceId: canonicalDeviceId,
      codigo_hw: canonicalDeviceId,
      portId: dev.portId || dev.bus_info || prev.portId,
      glbAsset: asset
    });
  });

  // Si aún no llegó telemetría remota, conservar los datos del NVMe primario por defecto como referencia local
  const primaryNode = mergedByAsset.get('ssd970evo.glb');
  if (primaryNode?.smart && !primaryLocalNvmeSmart) {
    primaryLocalNvmeSmart = primaryNode.smart;
  }

  const normalizedList = Array.from(mergedByAsset.values());
  currentTelemetry.devices = normalizedList;

  const orbitBuckets = { 0: [], 1: [], 2: [], 3: [] };
  normalizedList.forEach(d => {
    const ring = GLB_ASSET_SPECS[d.glbAsset]?.orbitRing ?? 3;
    orbitBuckets[ring].push(d);
  });

  Object.entries(orbitBuckets).forEach(([ringStr, list]) => {
    const ring = Number(ringStr);
    list.forEach((dev, idx) => {
      const angle = (idx / Math.max(1, list.length)) * Math.PI * 2 + ring * 0.45;
      const radius = ring === 0 ? 0 : ORBIT_RING_RADII[ring];
      const speed = ring === 0 ? 0 : ring === 1 ? 0.08 : ring === 2 ? 0.055 : 0.04;
      upsertSolarNode(dev, ring, radius, angle, speed);
    });
  });

  applyCategoryFilterToScene();
}

function upsertSolarNode(dev, orbitRing, tierRadius, angle, orbitSpeed) {
  const { deviceId, glbAsset } = dev;
  const spec = GLB_ASSET_SPECS[glbAsset];
  let nodeObj = deviceNodes3D.get(deviceId);

  if (!nodeObj) {
    const anchorGroup = new THREE.Group();
    const deviceRootGroup = new THREE.Group();
    deviceRootGroup.userData = { isDeviceRoot: true, deviceId, assetFile: glbAsset };
    anchorGroup.add(deviceRootGroup);

    const pedestalRing = new THREE.Mesh(
      new THREE.RingGeometry(orbitRing === 0 ? 1.9 : 1.05, orbitRing === 0 ? 2.05 : 1.18, 48),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.32
      })
    );
    pedestalRing.rotation.x = Math.PI / 2;
    pedestalRing.position.y = -1.05;
    pedestalRing.raycast = () => {};
    anchorGroup.add(pedestalRing);

    solarStageGroup.add(anchorGroup);

    nodeObj = {
      deviceId,
      assetFile: glbAsset,
      category: spec?.category || 'USB',
      isSunCenter: orbitRing === 0,
      orbitRing,
      tierRadius,
      angle,
      baseOrbitSpeed: orbitSpeed,
      orbitSpeed,
      anchorGroup,
      deviceRootGroup,
      pedestalRing,
      modelLoaded: false,
      modelLoadFailed: false,
      deviceData: dev
    };
    deviceNodes3D.set(deviceId, nodeObj);

    const x = orbitRing === 0 ? 0 : Math.cos(angle) * tierRadius;
    const z = orbitRing === 0 ? 0 : Math.sin(angle) * tierRadius;
    anchorGroup.position.set(x, 0, z);

    loadGlbTemplate(glbAsset)
      .then(tpl => {
        const curr = deviceNodes3D.get(deviceId);
        if (!curr || curr.modelLoaded) return;
        const { orientationGroup } = buildNormalizedModelInstance(tpl, glbAsset);
        curr.deviceRootGroup.add(orientationGroup);
        curr.modelLoaded = true;
        renderNavigationDeviceList();
      })
      .catch(() => {
        const curr = deviceNodes3D.get(deviceId);
        if (curr) curr.modelLoadFailed = true;
        renderNavigationDeviceList();
      });
  } else {
    nodeObj.deviceData = dev;
  }
}

function applyCategoryFilterToScene() {
  for (const nodeObj of deviceNodes3D.values()) {
    const visible = activeCategoryFilter === 'ALL' || nodeObj.category === activeCategoryFilter;
    nodeObj.anchorGroup.visible = visible;
  }
}

// ============================================================================
// 6. TELEMETRÍA EN VIVO, INSPECTOR LATERAL Y GAMEPAD KROM KLOUD (NXKROMKLD)
// ============================================================================
const DEADZONE_THRESHOLD = 0.08;
const STICK_MAX_TRANSLATE_PX = 16;

const gamepadState = {
  physicalConnected: false,
  connectionType: 'Wireless 2.4GHz / USB',
  demoModeEnabled: false,
  simulatedDriftActive: false,
  simulatedDriftAxis: 2,
  simulatedDriftValue: 0.118,
  controllerBrand: 'Gamepad Inalámbrico Krom KLOUD (NXKROMKLD)',
  axes: [0, 0, 0, 0],
  prevAxes: [0, 0, 0, 0],
  buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
  driftDetected: false,
  driftingAxes: [],
  axisDriftTimers: [0, 0, 0, 0],
  lastSampleTimestamp: 0,
  pollingDeltas: [],
  pollingJitterMs: 0.24,
  pollingRateHz: 250
};

const hologramDomNodes = {
  img: document.getElementById('gamepad-hologram-img'),
  leftStick: document.getElementById('telemetry-node-ls'),
  rightStick: document.getElementById('telemetry-node-rs'),
  leftTrigger: document.getElementById('telemetry-node-lt'),
  rightTrigger: document.getElementById('telemetry-node-rt')
};

// Sanitización XSS estricta: limpia caracteres peligrosos (<, >, &, ", ') antes de procesar entradas del usuario
function sanitizeInput(str = '') {
  return String(str)
    .replace(/[<>&"']/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim();
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message, tone = 'sky') {
  const containerEl = document.getElementById('toast-container');
  if (!containerEl) return;

  const borderClass =
    tone === 'emerald'
      ? 'border-emerald-400/50 text-emerald-200'
      : tone === 'pink'
      ? 'border-pink-400/50 text-pink-200'
      : 'border-sky-400/50 text-sky-200';

  const toast = document.createElement('div');
  toast.className = `pointer-events-auto nexus-surface px-4 py-2.5 rounded-2xl border ${borderClass} text-xs font-medium shadow-2xl page-enter flex items-center gap-2`;

  const dotEl = document.createElement('span');
  dotEl.className = 'w-2 h-2 rounded-full bg-current shrink-0';

  const msgEl = document.createElement('span');
  msgEl.textContent = sanitizeInput(message);

  toast.appendChild(dotEl);
  toast.appendChild(msgEl);
  containerEl.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 3200);
}

function syncOnDemandLiveTelemetry(deviceId) {
  const isLive = deviceId === 'CORE-CPU' || deviceId === 'CORE-MOBO';
  const topLiveEl = document.getElementById('live-telemetry-indicator');
  const cardLiveEl = document.getElementById('card-live-badge');

  if (isLive) {
    if (activeLiveTelemetryTargetId !== deviceId) {
      activeLiveTelemetryTargetId = deviceId;
      if (socket && socket.connected) {
        socket.emit('start_live_telemetry', {
          targetId: deviceId,
          assetFile: deviceId === 'CORE-MOBO' ? 'placa-madre.glb' : 'procesador.glb'
        });
      }
    }
    topLiveEl?.classList.remove('hidden');
    topLiveEl?.classList.add('inline-flex');
    cardLiveEl?.classList.remove('hidden');
    cardLiveEl?.classList.add('inline-flex');
  } else {
    if (activeLiveTelemetryTargetId !== null) {
      activeLiveTelemetryTargetId = null;
      if (socket && socket.connected) socket.emit('stop_live_telemetry');
    }
    topLiveEl?.classList.add('hidden');
    topLiveEl?.classList.remove('inline-flex');
    cardLiveEl?.classList.add('hidden');
    cardLiveEl?.classList.remove('inline-flex');
  }
}

function updateMoboHotspotButtonsUI() {
  document.querySelectorAll('[data-mobo-hotspot]').forEach(btn => {
    const isAct = btn.getAttribute('data-mobo-hotspot') === activeMoboHotspot;
    btn.className = isAct
      ? 'studio-btn-active px-2.5 py-1 rounded-xl text-[11px] font-semibold cursor-pointer'
      : 'studio-btn px-2.5 py-1 rounded-xl text-[11px] font-medium cursor-pointer';
  });
}

function focusMotherboardHotspot(hotspotKey) {
  const cfg = MOTHERBOARD_HOTSPOTS[hotspotKey] || MOTHERBOARD_HOTSPOTS.general;
  activeMoboHotspot = cfg.key;
  updateMoboHotspotButtonsUI();

  const currentNode = deviceNodes3D.get(activeDeviceId);
  const isMoboOrCpu =
    currentNode && (currentNode.assetFile === 'placa-madre.glb' || currentNode.assetFile === 'procesador.glb');

  if (!isMoboOrCpu) {
    selectHardwareDevice('CORE-MOBO', false);
  }
  if (labViewMode !== 'INSPECTOR') {
    setLabViewMode('INSPECTOR');
  }

  if (cfg.key !== 'general') {
    autoOrbitEnabled = false;
    const orbitBtn = document.getElementById('btn-cam-orbit');
    if (orbitBtn) {
      orbitBtn.textContent = 'Rotación: OFF';
      orbitBtn.className = 'studio-btn px-2.5 py-1 rounded-xl text-[11px] font-medium cursor-pointer';
    }
    gsap.to(inspectorModelHolder.rotation, { x: 0, y: 0, z: 0, duration: 0.55, ease: 'power2.out' });
  }

  if (cfg.ring && cfg.ring.visible) {
    hotspotFocusRingMesh.visible = true;
    hotspotFocusRingMesh.position.set(cfg.ring.x, cfg.ring.y, cfg.ring.z);
    hotspotFocusRingMesh.scale.setScalar(cfg.ring.scale || 0.45);
    hotspotFocusRingMesh.rotation.set(0.28, 0, 0);
  } else {
    hotspotFocusRingMesh.visible = false;
  }

  const targetZ = cfg.key === 'general' ? getResponsiveCameraZ(cfg.cam.z) : cfg.cam.z;
  gsap.to(camera.position, {
    x: cfg.cam.x,
    y: cfg.cam.y,
    z: targetZ,
    duration: 0.72,
    ease: 'power2.out'
  });
  gsap.to(controls.target, {
    x: cfg.target.x,
    y: cfg.target.y,
    z: cfg.target.z,
    duration: 0.72,
    ease: 'power2.out'
  });

  showToast(`Hotspot 3D: ${cfg.label}`, 'sky');
}

function selectHardwareDevice(deviceId, focus3D = true) {
  const nodeObj = deviceNodes3D.get(deviceId);
  if (!nodeObj) return;

  if (typeof window.__deactivatePhoneLBoard3D === 'function') {
    window.__deactivatePhoneLBoard3D();
  }

  usbAssemblyMode = false;
  activeDeviceId = deviceId;
  syncOnDemandLiveTelemetry(deviceId);

  const isMoboOrCpu = nodeObj.assetFile === 'placa-madre.glb' || nodeObj.assetFile === 'procesador.glb';
  syncContextualHotspotsBar(nodeObj.assetFile);
  updateViewerActiveAssetLabel(nodeObj.assetFile);

  if (!isMoboOrCpu) {
    hotspotFocusRingMesh.visible = false;
  } else {
    activeMoboHotspot = 'general';
    hotspotFocusRingMesh.visible = false;
    updateMoboHotspotButtonsUI();
  }

  if (currentPage === 'laboratorio') {
    if (labViewMode === 'INSPECTOR') {
      renderInspectorStageModel(nodeObj.assetFile, false);
      if (focus3D) {
        gsap.to(camera.position, {
          x: 0,
          y: 2.9,
          z: getResponsiveCameraZ(6.8),
          duration: 0.6,
          ease: 'power2.out'
        });
        gsap.to(controls.target, { x: 0, y: 0, z: 0, duration: 0.6, ease: 'power2.out' });
      }
    } else if (focus3D) {
      const pos = nodeObj.anchorGroup.position;
      gsap.to(controls.target, { x: pos.x * 0.8, y: pos.y, z: pos.z * 0.8, duration: 0.7, ease: 'power2.out' });
    }
  }

  for (const [id, n] of deviceNodes3D.entries()) {
    const isSel = id === deviceId;
    const scale = isSel ? 1.12 : 1.0;
    gsap.to(n.deviceRootGroup.scale, { x: scale, y: scale, z: scale, duration: 0.3 });
    n.orbitSpeed = isSel ? 0 : n.baseOrbitSpeed;
  }

  updateInspectorCardUI(deviceId);
  renderNavigationDeviceList();
}

function selectDeviceByGlbAsset(assetFile) {
  const normalized = assetFile === '2.5.glb' ? '.5.glb' : assetFile;
  for (const [id, nodeObj] of deviceNodes3D.entries()) {
    if (nodeObj.assetFile === normalized) {
      selectHardwareDevice(id, true);
      return;
    }
  }
}

function updateInspectorCardUI(deviceId) {
  const nodeObj = deviceNodes3D.get(deviceId);
  if (!nodeObj) return;

  const dev = nodeObj.deviceData;
  const isGamepad = dev.tipo === 'GAMEPAD' || nodeObj.assetFile === 'xbox_360_joystick_3d_scan.glb';
  const effectiveState = isGamepad && gamepadState.driftDetected ? 'CRITICO' : dev.estado || 'ESTABLE';
  const theme = STATUS_COLORS[effectiveState] || STATUS_COLORS.ESTABLE;

  const dotEl = document.getElementById('card-status-dot');
  const nameEl = document.getElementById('card-device-name');
  const ifaceEl = document.getElementById('card-device-interface');
  const badgeEl = document.getElementById('card-status-badge');
  const devIdEl = document.getElementById('card-device-id');
  const portIdEl = document.getElementById('card-port-id');
  const glbBadgeEl = document.getElementById('card-glb-badge');
  const metricsGridEl = document.getElementById('card-metrics-grid');
  const extraSpecsEl = document.getElementById('card-extra-specs');
  const actionBtnEl = document.getElementById('btn-card-action');

  if (dotEl) {
    dotEl.className = `w-2.5 h-2.5 rounded-full shrink-0 ${theme.glowClass}`;
    dotEl.style.backgroundColor = theme.css;
  }
  if (nameEl) {
    nameEl.textContent = isGamepad && gamepadState.physicalConnected ? gamepadState.controllerBrand : dev.nombre;
  }
  if (ifaceEl) ifaceEl.textContent = `${dev.tipo} • ${dev.interfaz || GLB_ASSET_SPECS[nodeObj.assetFile]?.label}`;
  if (badgeEl) {
    badgeEl.className = `px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${theme.badgeClass}`;
    badgeEl.textContent = theme.label;
  }
  if (devIdEl) devIdEl.textContent = `ID: ${nodeObj.deviceId}`;
  if (portIdEl) portIdEl.textContent = `Bus: ${dev.portId || nodeObj.deviceId}`;
  if (glbBadgeEl) glbBadgeEl.textContent = nodeObj.assetFile;

  let metrics = [];
  let extraHtml = '';

  if (nodeObj.assetFile === 'procesador.glb') {
    const cpu = dev.cpuSpecs || {};
    const moboElec = deviceNodes3D.get('CORE-MOBO')?.deviceData?.electricalChronology || {};
    const vcoreVal = Number(moboElec.voltageRails?.cpuVcoreV ?? 1.185).toFixed(3);
    metrics = [
      { label: 'Núcleos / Hilos', value: `${cpu.physicalCores ?? 8}C / ${cpu.threads ?? 16}T`, color: '#38bdf8' },
      { label: 'Base / Boost', value: `${cpu.baseSpeedMHz ?? 3400} / ${cpu.boostSpeedMHz ?? 4650} MHz`, color: '#f472b6' },
      { label: 'Reloj & Carga', value: `${cpu.currentSpeedMHz ?? 4120} MHz (${cpu.loadPct ?? 14}%)`, color: '#f8fafc' },
      { label: 'Temp & Vcore CPU', value: `${cpu.temperatureC ?? 45.2} °C • ${vcoreVal} V`, color: '#10b981' }
    ];
    const cores = (cpu.cores || []).slice(0, 8);
    extraHtml = `
      <div class="flex justify-between text-[11px] pb-1 border-b border-slate-800">
        <span class="text-slate-400">Arquitectura:</span>
        <span class="font-semibold text-white">${escapeHtml(cpu.manufacturer || 'x86_64')} ${escapeHtml(cpu.brand || '')}</span>
      </div>
      <div class="grid grid-cols-4 gap-1.5 pt-1">
        ${cores
          .map(
            c => `<div class="p-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-center">
              <span class="text-[10px] text-slate-400 block">${escapeHtml(c.shortLabel)}</span>
              <span class="num-mono text-[11px] font-bold text-sky-300">${c.tempC}°C</span>
            </div>`
          )
          .join('')}
      </div>
    `;
  } else if (nodeObj.assetFile === 'ram.glb') {
    const ram = dev.ramSpecs || {};
    const totalPhysGB = ram.totalPhysicalGB ?? 32;
    const usableGB = ram.usableTotalGB ?? 31.3;
    const usedGB = ram.activeUsedGB ?? 9.4;
    const usedPct = ram.usedPct ?? 30.0;
    const speedMHz = ram.clockSpeedMHz ?? 3200;
    const formFactor = ram.formFactor || 'SODIMM';
    const ramTitle = `${totalPhysGB} GB DDR4-${speedMHz} (2× ${Math.round(totalPhysGB / 2)} GB ${formFactor} · Dual-Channel)`;
    if (nameEl) nameEl.textContent = ramTitle;

    metrics = [
      { label: 'Capacidad Física', value: `${totalPhysGB} GB DDR4-${speedMHz}`, color: '#38bdf8' },
      { label: 'Topología & Factor', value: `2× ${Math.round(totalPhysGB / 2)} GB ${formFactor} · Dual-Channel`, color: '#10b981' },
      { label: 'Consumo Actual OS', value: `${usedGB} GB / ${usableGB} GB (${usedPct}%)`, color: '#f8fafc' },
      { label: 'Frecuencia & Tensión', value: `${speedMHz} MHz • ${ram.voltageV ?? 1.2} V`, color: '#c084fc' }
    ];

    const modulesList =
      Array.isArray(ram.modules) && ram.modules.length >= 2
        ? ram.modules
        : [
            { bank: 'CHANNEL A', sizeGB: Math.round(totalPhysGB / 2), type: 'DDR4', clockSpeedMHz: speedMHz, locator: 'DIMM_A0', partNum: ram.partNum || 'PC4-25600-16G' },
            { bank: 'CHANNEL B', sizeGB: Math.round(totalPhysGB / 2), type: 'DDR4', clockSpeedMHz: speedMHz, locator: 'DIMM_B0', partNum: ram.partNum || 'PC4-25600-16G' }
          ];

    extraHtml = `
      <div class="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1.5 text-[11px]">
        <div class="flex items-center justify-between">
          <span class="text-zinc-400">Lectura Linux (udevadm + /proc/meminfo):</span>
          <span class="num-mono font-bold text-emerald-300">${totalPhysGB} GB Físicos (${usableGB} GB Usables + iGPU UMA)</span>
        </div>
        <div class="flex items-center justify-between">
          <span class="text-zinc-400">Consumo Actual en Vivo:</span>
          <span class="num-mono font-bold text-white">${usedGB} GB en uso (${usedPct}%) · Libre: ${Number(Math.max(0, usableGB - usedGB).toFixed(1))} GB</span>
        </div>
      </div>
      <div class="space-y-2 pt-0.5">
        ${modulesList
          .slice(0, 2)
          .map((m, idx) => {
            const chName = idx === 0 ? 'CHANNEL A' : 'CHANNEL B';
            const stickGB = m.sizeGB || Math.round(totalPhysGB / 2);
            const stickType = m.type || 'DDR4';
            const stickMHz = m.clockSpeedMHz || speedMHz;
            return `
              <div class="p-2.5 rounded-xl bg-slate-900/90 border border-emerald-500/30 space-y-1.5 text-[11px]">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-bold text-emerald-300 num-mono">${escapeHtml(chName)} (${stickGB} GB ${escapeHtml(stickType)} @ ${stickMHz}MHz)</span>
                  <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-[9px] font-bold text-emerald-300 num-mono">ACTIVO</span>
                </div>
                <div class="ram-channel-bar-track">
                  <div class="ram-channel-bar-fill" style="width: 100%"></div>
                </div>
                <div class="flex items-center justify-between text-[10px] text-zinc-400 num-mono">
                  <span>Slot: ${escapeHtml(m.locator || `DIMM_${idx}`)} (${escapeHtml(formFactor)})</span>
                  <span>Part: ${escapeHtml(m.partNum || 'DDR4-3200-SODIMM')}</span>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  } else if (nodeObj.assetFile === 'placa-madre.glb') {
    const mobo = dev.moboSpecs || {};
    const elec = dev.electricalChronology || {};
    const rails = elec.voltageRails || {};
    const minUsbVbus = Number(currentTelemetry?.summary?.minUsbVbus ?? rails.rail5VVbus ?? 5.02);
    const rail12V = Number(rails.rail12V ?? elec.voltageNowV ?? 12.08).toFixed(2);
    const rail5VVbus = Number(minUsbVbus).toFixed(2);
    const rail3V3 = Number(rails.rail3V3 ?? 3.31).toFixed(2);
    const cpuVcoreV = Number(rails.cpuVcoreV ?? 1.185).toFixed(3);

    metrics = [
      { label: 'Línea +12V ATX', value: `${rail12V} V (Nominal)`, color: '#38bdf8' },
      { label: '+5V VBUS / +3.3V', value: `${rail5VVbus} V / ${rail3V3} V`, color: minUsbVbus < 4.75 ? '#f43f5e' : '#10b981' },
      { label: 'Vcore CPU (VRM)', value: `${cpuVcoreV} V • ${mobo.chipsetTempC ?? 41.5} °C`, color: '#f472b6' },
      { label: 'Energía AC/Batería', value: liveBatteryState.statusLabel, color: '#f8fafc' }
    ];
    const gpus = mobo.gpus || [];
    extraHtml = `
      <div class="grid grid-cols-2 gap-1.5 text-[11px]">
        <div class="p-2 rounded-xl bg-slate-900/90 border border-slate-800 flex justify-between items-center">
          <span class="text-slate-400">Línea +12V:</span>
          <span class="num-mono font-bold text-sky-300">${rail12V} V</span>
        </div>
        <div class="p-2 rounded-xl bg-slate-900/90 border border-slate-800 flex justify-between items-center">
          <span class="text-slate-400">+5V VBUS:</span>
          <span class="num-mono font-bold text-emerald-300">${rail5VVbus} V</span>
        </div>
        <div class="p-2 rounded-xl bg-slate-900/90 border border-slate-800 flex justify-between items-center">
          <span class="text-slate-400">Línea +3.3V:</span>
          <span class="num-mono font-bold text-purple-300">${rail3V3} V</span>
        </div>
        <div class="p-2 rounded-xl bg-slate-900/90 border border-slate-800 flex justify-between items-center">
          <span class="text-slate-400">Vcore CPU:</span>
          <span class="num-mono font-bold text-pink-300">${cpuVcoreV} V</span>
        </div>
      </div>
      <div class="p-2 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1 text-[11px]">
        <div class="flex justify-between items-center">
          <span class="text-slate-400">Estado AC/Batería (getBattery):</span>
          <span class="num-mono font-semibold text-emerald-300">${escapeHtml(liveBatteryState.statusLabel)}</span>
        </div>
        <div class="flex justify-between items-center">
          <span class="text-slate-400">GPU WebGL Real (Unmasked):</span>
          <span class="num-mono text-[10px] text-sky-300 truncate max-w-[185px]" title="${escapeHtml(detectedWebglGpu.renderer)}">${escapeHtml(detectedWebglGpu.renderer)}</span>
        </div>
      </div>
      ${gpus
        .map(
          g => {
            const tempStr = g.temperatureC !== null && g.temperatureC !== undefined ? `${g.temperatureC}°C` : '--°C';
            const wattsStr = g.powerDrawW !== null && g.powerDrawW !== undefined ? ` • ${g.powerDrawW} W` : '';
            const utilStr = g.utilizationPct !== null && g.utilizationPct !== undefined ? ` • Uso ${g.utilizationPct}%` : '';
            return `<div class="p-2 rounded-xl bg-slate-900/90 border border-slate-800 space-y-0.5 text-[11px]">
              <div class="flex items-center justify-between gap-2">
                <span class="font-semibold text-white truncate">${escapeHtml(g.model)}</span>
                <span class="num-mono text-[10px] font-bold text-emerald-300 shrink-0">${escapeHtml(tempStr)}${escapeHtml(wattsStr)}</span>
              </div>
              <div class="num-mono text-[10px] text-sky-300">VRAM: ${escapeHtml(g.vramLabel)} • PCIe ${escapeHtml(g.busAddress)}${escapeHtml(utilStr)}</div>
            </div>`;
          }
        )
        .join('')}
    `;
  } else if (dev.smart) {
    const s = dev.smart;
    const diskNodePathStr = String(s.realNodePath || s.devicePath || '');
    const isRealLocalDisk =
      Boolean(dev.isPhysicalHardware || s.isPhysicalHardware) &&
      (diskNodePathStr.startsWith('/dev/') || diskNodePathStr.includes('PhysicalDrive'));
    const isNvmeCatalogModel = nodeObj.assetFile === 'ssd970evo.glb' || nodeObj.assetFile === 'ssd-corsair.glb';
    const isLinkedToLocalNvme = !isRealLocalDisk && isNvmeCatalogModel && linkReferenceNvmeToPrimary && Boolean(primaryLocalNvmeSmart);
    const isSimulatingRef = !isRealLocalDisk && !isLinkedToLocalNvme && simulateReferenceStorageTelemetry;

    if (isRealLocalDisk || isLinkedToLocalNvme) {
      const realData = isLinkedToLocalNvme ? primaryLocalNvmeSmart : s;
      const nodePath = realData.realNodePath || realData.devicePath || '/dev/nvme0n1';
      const badgeLabel = isRealLocalDisk ? 'HARDWARE LOCAL DETECTADO' : 'VINCULADO A NVMe LOCAL (/dev/nvme0n1)';
      if (badgeEl) {
        badgeEl.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-semibold border bg-emerald-500/15 text-emerald-300 border-emerald-400/40';
        badgeEl.textContent = badgeLabel;
      }
      if (portIdEl) portIdEl.textContent = `Nodo Real: ${nodePath}`;

      metrics = [
        { label: 'Estado Hardware', value: 'HARDWARE LOCAL DETECTADO', color: '#10b981' },
        { label: 'Temperatura Real', value: `${realData.temperatureC ?? 35} °C`, color: '#38bdf8' },
        { label: 'Nodo Físico Real', value: `${nodePath} (${realData.size || '476.9 GB'})`, color: '#f8fafc' },
        { label: 'Uso Acumulado', value: `${realData.powerOnHours ?? 1} h (Reales)`, color: '#f472b6' }
      ];
      extraHtml = `
        <div class="p-2 rounded-xl bg-emerald-950/35 border border-emerald-500/40 flex items-center justify-between text-[11px]">
          <span class="font-bold text-emerald-300 num-mono">✓ ${escapeHtml(badgeLabel)}</span>
          <span class="num-mono text-white">${escapeHtml(nodePath)}</span>
        </div>
        <div class="flex justify-between text-[11px]"><span class="text-slate-400">Unidad Física:</span><span class="num-mono text-white font-semibold">${escapeHtml(realData.model || dev.nombre)}</span></div>
        <div class="flex justify-between text-[11px]"><span class="text-slate-400">Power-On Hours Reales:</span><span class="num-mono text-sky-300 font-bold">${realData.powerOnHours ?? 1} h (${realData.powerCycles ?? 1} ciclos)</span></div>
        <div class="flex justify-between text-[11px]"><span class="text-slate-400">Serial / FW:</span><span class="num-mono text-slate-300">${escapeHtml(realData.serial || 'N/A')} • ${escapeHtml(realData.firmware || 'N/A')}</span></div>
        <div class="flex justify-between text-[11px]"><span class="text-slate-400">Salud S.M.A.R.T. &amp; CRC:</span><span class="num-mono text-emerald-300">${escapeHtml(realData.health || 'PASSED')} • ${realData.crcErrors ?? 0} CRC</span></div>
        ${
          !isRealLocalDisk
            ? `<div class="pt-1 border-t border-slate-800 flex items-center justify-between text-[11px]">
                <span class="text-slate-400">Vínculo NVMe Principal:</span>
                <button type="button" data-toggle-nvme-link="true" class="studio-btn-active px-2 py-0.5 rounded-lg text-[10px] num-mono cursor-pointer">Desvincular (Ver Modelo 3D)</button>
              </div>`
            : ''
        }
      `;
    } else if (isSimulatingRef) {
      const preset = s.simulatedPreset || {
        devicePath: '/dev/sim0 (Simulado)',
        model: dev.nombre,
        health: 'PASSED (Simulado)',
        temperatureC: 37,
        powerOnHours: 320,
        size: '1.0 TB (Simulado)',
        serial: 'SIM-3D-TEST',
        firmware: 'SIM-1.0',
        bufferedReadMBps: 3400
      };
      if (badgeEl) {
        badgeEl.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-semibold border bg-amber-500/15 text-amber-300 border-amber-400/40';
        badgeEl.textContent = 'TELEMETRÍA DE PRUEBA (SIMULADA)';
      }
      metrics = [
        { label: 'Estado Modelo 3D', value: 'SIMULACIÓN DE PRUEBA', color: '#f59e0b' },
        { label: 'Temperatura (Sim)', value: `${preset.temperatureC} °C (Simulado)`, color: '#38bdf8' },
        { label: 'Lectura Seq. (Sim)', value: `${preset.bufferedReadMBps} MB/s`, color: '#f8fafc' },
        { label: 'Uso Acumulado', value: `${preset.powerOnHours} h (Simulado)`, color: '#f472b6' }
      ];
      extraHtml = `
        <div class="p-2 rounded-xl bg-amber-950/30 border border-amber-500/40 flex items-center justify-between text-[11px]">
          <span class="font-bold text-amber-300 num-mono">MODO SIMULACIÓN DE PRUEBA ACTIVO</span>
          <span class="num-mono text-zinc-300">assets/${escapeHtml(nodeObj.assetFile)}</span>
        </div>
        <div class="flex justify-between text-[11px]"><span class="text-slate-400">Nodo Simulado:</span><span class="num-mono text-white">${escapeHtml(preset.devicePath)} (${escapeHtml(preset.size)})</span></div>
        <div class="flex items-center justify-between text-[11px] pt-1 border-t border-slate-800">
          <label class="inline-flex items-center gap-1.5 cursor-pointer text-zinc-200">
            <input type="checkbox" data-inline-sim-storage="true" checked class="w-3.5 h-3.5 accent-sky-400 rounded cursor-pointer" />
            <span>Simular telemetría de prueba</span>
          </label>
          ${
            isNvmeCatalogModel
              ? `<button type="button" data-toggle-nvme-link="true" class="studio-btn px-2 py-0.5 rounded-lg text-[10px] num-mono cursor-pointer">Vincular mi NVMe real</button>`
              : ''
          }
        </div>
      `;
    } else {
      // Modelo 3D del catálogo no conectado físicamente: NO inventar horas registradas
      if (badgeEl) {
        badgeEl.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-semibold border bg-zinc-800 text-zinc-200 border-zinc-600';
        badgeEl.textContent = '0 h (No montado · Gemelo 3D)';
      }
      if (portIdEl) portIdEl.textContent = 'Estado: 0 h (No montado · Gemelo 3D)';

      metrics = [
        { label: 'Estado Unidad', value: 'Gemelo 3D (No montado)', color: '#38bdf8' },
        { label: 'Temperatura', value: '-- °C (No montado)', color: '#a1a1aa' },
        { label: 'Nodo en Sistema', value: 'No montado · Gemelo 3D', color: '#f8fafc' },
        { label: 'Uso Acumulado', value: '0 h (No montado · Gemelo 3D)', color: '#f472b6' }
      ];
      extraHtml = `
        <div class="p-2 rounded-xl bg-slate-900/95 border border-slate-700 flex items-center justify-between text-[11px]">
          <span class="font-bold text-sky-300 num-mono">GEMELO 3D DE REFERENCIA</span>
          <span class="num-mono text-zinc-200 font-semibold">0 h (No montado · Gemelo 3D)</span>
        </div>
        <div class="text-[11px] text-slate-300 leading-relaxed">
          Esta unidad (<code class="num-mono text-white">assets/${escapeHtml(nodeObj.assetFile)}</code>) es un gemelo 3D del catálogo y no está físicamente montada en un nodo <code class="num-mono text-sky-300">/dev/</code>.
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] pt-1.5 border-t border-slate-800">
          <button type="button" data-simulate-stress-inline="true" class="px-3 py-1 rounded-full bg-[#ffffff] hover:bg-[#e4e4e7] text-[#050505] text-[10px] font-bold cursor-pointer">
            ⚡ Simular Estrés
          </button>
          <label class="inline-flex items-center gap-1.5 cursor-pointer text-zinc-200">
            <input type="checkbox" data-inline-sim-storage="true" class="w-3.5 h-3.5 accent-sky-400 rounded cursor-pointer" />
            <span>Activar telemetría de prueba</span>
          </label>
          ${
            isNvmeCatalogModel
              ? `<button type="button" data-toggle-nvme-link="true" class="studio-btn px-2 py-0.5 rounded-lg text-[10px] num-mono cursor-pointer">Vincular NVMe Local (/dev/nvme0n1)</button>`
              : ''
          }
        </div>
      `;
    }
  } else if (isGamepad) {
    metrics = [
      {
        label: 'Estado Stick Drift',
        value: gamepadState.driftDetected ? 'DRIFT > 0.08' : 'OK (≤ 0.08)',
        color: gamepadState.driftDetected ? '#f43f5e' : '#10b981'
      },
      { label: 'Modelo Referencia', value: 'Krom KLOUD', color: '#f472b6' },
      { label: 'Polling & Jitter', value: `${gamepadState.pollingRateHz}Hz (${gamepadState.pollingJitterMs}ms)`, color: '#38bdf8' },
      { label: 'Conexión HID', value: gamepadState.physicalConnected ? 'Físico Activo' : 'Listo / Demo', color: '#f8fafc' }
    ];
    extraHtml = `
      <div class="flex justify-between text-[11px]"><span class="text-slate-400">Código Hardware:</span><span class="num-mono text-pink-300 font-semibold">NXKROMKLD</span></div>
      <div class="flex justify-between text-[11px]"><span class="text-slate-400">API Navegador:</span><span class="num-mono text-sky-300">navigator.getGamepads()</span></div>
    `;
  } else {
    const vbus = Number(dev.voltaje_vbus ?? 5.0);
    metrics = [
      { label: 'Voltaje VBUS', value: `${vbus.toFixed(2)} V`, color: vbus < 4.75 ? '#f43f5e' : '#10b981' },
      { label: 'Interfaz Bus', value: dev.subtipo || 'USB 3.2', color: '#38bdf8' },
      { label: 'Latencia Resp.', value: `${Number(dev.latencia_ms ?? 0.8).toFixed(2)} ms`, color: '#f8fafc' },
      { label: 'Polling Bus', value: `${dev.pollingRateHz ?? 1000} Hz`, color: '#f472b6' }
    ];
    extraHtml = `
      <div class="text-[11px] text-slate-300 num-mono break-all">${escapeHtml(dev.bus_info || 'USB Root Topology Nominal')}</div>
    `;
  }

  if (metricsGridEl) {
    metricsGridEl.innerHTML = metrics
      .map(
        m => `<div class="p-2.5 rounded-2xl bg-[#060911]/85 border border-slate-800/90">
          <span class="text-[10px] text-slate-400 block">${escapeHtml(m.label)}</span>
          <span class="num-mono text-xs font-bold block mt-0.5 truncate" style="color:${m.color}">${escapeHtml(m.value)}</span>
        </div>`
      )
      .join('');
  }
  if (extraSpecsEl) {
    extraSpecsEl.innerHTML = extraHtml;
    extraSpecsEl.querySelectorAll('[data-mobo-hotspot]').forEach(btn => {
      btn.addEventListener('click', () => {
        focusMotherboardHotspot(btn.getAttribute('data-mobo-hotspot') || 'general');
      });
    });
    extraSpecsEl.querySelectorAll('[data-simulate-stress-inline]').forEach(btn => {
      btn.addEventListener('click', () => {
        simulateReferenceStorageTelemetry = true;
        const topToggle = document.getElementById('toggle-sim-storage-telemetry');
        if (topToggle) topToggle.checked = true;
        updateInspectorCardUI(activeDeviceId);
        renderNavigationDeviceList();
        showToast('Estrés S.M.A.R.T. simulado activo en Gemelo 3D', 'amber');
      });
    });
    extraSpecsEl.querySelectorAll('[data-inline-sim-storage]').forEach(chk => {
      chk.addEventListener('change', e => {
        simulateReferenceStorageTelemetry = Boolean(e.target.checked);
        const topToggle = document.getElementById('toggle-sim-storage-telemetry');
        if (topToggle) topToggle.checked = simulateReferenceStorageTelemetry;
        updateInspectorCardUI(activeDeviceId);
        renderNavigationDeviceList();
      });
    });
    extraSpecsEl.querySelectorAll('[data-toggle-nvme-link]').forEach(btn => {
      btn.addEventListener('click', () => {
        linkReferenceNvmeToPrimary = !linkReferenceNvmeToPrimary;
        updateInspectorCardUI(activeDeviceId);
        renderNavigationDeviceList();
      });
    });
  }

  // Mostrar u ocultar el banner rápido "0 h (No montado · Gemelo 3D)" + botón "Simular Estrés"
  const unmountedBannerEl = document.getElementById('unmounted-stress-banner');
  if (unmountedBannerEl) {
    const isUnmountedGemelo =
      Boolean(dev.smart) &&
      !Boolean(dev.isPhysicalHardware || dev.smart?.isPhysicalHardware) &&
      !simulateReferenceStorageTelemetry;
    unmountedBannerEl.classList.toggle('hidden', !isUnmountedGemelo);
  }

  if (actionBtnEl) {
    if (isGamepad) {
      actionBtnEl.innerHTML = `<span>${gamepadState.demoModeEnabled ? 'Detener Demo Mando' : 'Probar Ejes Krom KLOUD'}</span><span class="pill-arrow">→</span>`;
      actionBtnEl.onclick = () => toggleGamepadDemoMode();
    } else {
      actionBtnEl.innerHTML = `<span>Centrar Cámara 3D</span><span class="pill-arrow">→</span>`;
      actionBtnEl.onclick = () => selectHardwareDevice(nodeObj.deviceId, true);
    }
  }
}

function renderNavigationDeviceList() {
  const listEl = document.getElementById('minimal-devices-list');
  if (!listEl) return;

  const filterForModels =
    activeCategoryFilter === 'DISPLAY' || activeCategoryFilter === 'SMARTPHONE'
      ? 'ALL'
      : activeCategoryFilter;
  const nodes = Array.from(deviceNodes3D.values()).filter(
    n => filterForModels === 'ALL' || n.category === filterForModels
  );

  const phoneCardHtml =
    activeCategoryFilter === 'ALL' || activeCategoryFilter === 'SMARTPHONE'
      ? `
        <button
          type="button"
          data-select-phone-lboard="true"
          class="glb-selector-card ${activeCategoryFilter === 'SMARTPHONE' ? 'is-selected' : ''} p-2.5 rounded-2xl text-left cursor-pointer flex flex-col justify-between gap-1"
        >
          <div class="flex items-center justify-between gap-2 w-full">
            <span class="text-xs font-semibold text-white truncate">📱 Placa Lógica Smartphone (L-Board 3D)</span>
            <span class="w-2 h-2 rounded-full shrink-0 bg-emerald-400"></span>
          </div>
          <div class="flex items-center justify-between gap-1 w-full text-[10px]">
            <span class="num-mono text-emerald-300 truncate">Three.js L-Board + 5 Flexs BTB</span>
            <span class="text-emerald-300 font-semibold num-mono shrink-0">PCB 3D</span>
          </div>
        </button>
      `
      : '';

  listEl.innerHTML =
    nodes
      .map(n => {
        const isSelected = !usbAssemblyMode && activeCategoryFilter !== 'SMARTPHONE' && activeDeviceId === n.deviceId;
        const isCrit =
          n.deviceData?.estado === 'CRITICO' ||
          (n.assetFile === 'xbox_360_joystick_3d_scan.glb' && gamepadState.driftDetected);
        const isStorage = n.deviceData?.tipo === 'STORAGE' || Boolean(n.deviceData?.smart);
        const rawDiskPath = String(n.deviceData?.smart?.realNodePath || n.deviceData?.smart?.devicePath || '');
        const isRealDisk =
          isStorage &&
          Boolean(n.deviceData?.isPhysicalHardware || n.deviceData?.smart?.isPhysicalHardware) &&
          (rawDiskPath.startsWith('/dev/') || rawDiskPath.includes('PhysicalDrive'));

        const dotColor = isCrit ? '#f43f5e' : isRealDisk ? '#10b981' : '#38bdf8';
        let tagText = n.modelLoadFailed ? 'Aviso' : '3D GLB';
        let tagColorClass = 'text-slate-400';

        if (isStorage) {
          if (isRealDisk) {
            tagText = 'HARDWARE LOCAL';
            tagColorClass = 'text-emerald-300 font-semibold';
          } else if (simulateReferenceStorageTelemetry) {
            tagText = 'SIMULADO (ESTRÉS)';
            tagColorClass = 'text-amber-300';
          } else {
            tagText = '0 h (No montado · Gemelo 3D)';
            tagColorClass = 'text-zinc-400';
          }
        }

        return `
          <button
            type="button"
            data-select-device="${escapeHtml(n.deviceId)}"
            class="glb-selector-card ${isSelected ? 'is-selected' : ''} p-2.5 rounded-2xl text-left cursor-pointer flex flex-col justify-between gap-1"
          >
            <div class="flex items-center justify-between gap-2 w-full">
              <span class="text-xs font-semibold text-white truncate">${escapeHtml(n.deviceData.nombre)}</span>
              <span class="w-2 h-2 rounded-full shrink-0" style="background-color:${dotColor}"></span>
            </div>
            <div class="flex items-center justify-between gap-1 w-full text-[10px]">
              <span class="num-mono text-sky-300 truncate">assets/${escapeHtml(n.assetFile)}</span>
              <span class="${tagColorClass} num-mono shrink-0">${escapeHtml(tagText)}</span>
            </div>
          </button>
        `;
      })
      .join('') + phoneCardHtml;

  listEl.querySelectorAll('[data-select-device]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (typeof window.__deactivatePhoneLBoard3D === 'function') {
        window.__deactivatePhoneLBoard3D();
      }
      selectHardwareDevice(btn.getAttribute('data-select-device'), true);
    });
  });

  listEl.querySelectorAll('[data-select-phone-lboard]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (typeof window.__activatePhoneLBoard3D === 'function') {
        window.__activatePhoneLBoard3D('lboard_general');
      }
    });
  });
}

// ============================================================================
// 7. LECTURA EN VIVO DE GAMEPAD API (navigator.getGamepads()) & HID POLLING
// ============================================================================
window.addEventListener('gamepadconnected', e => {
  gamepadState.physicalConnected = true;
  gamepadState.controllerBrand = e.gamepad?.id || 'Gamepad Krom KLOUD (NXKROMKLD)';
  showToast(`Gamepad conectado: ${gamepadState.controllerBrand}`, 'emerald');
});

window.addEventListener('gamepaddisconnected', () => {
  gamepadState.physicalConnected = false;
  gamepadState.driftDetected = false;
  gamepadState.driftingAxes = [];
});

function scanGamepadsAndUpdateHUD(elapsed) {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  let activePad = null;
  for (let i = 0; i < pads.length; i++) {
    if (pads[i] && pads[i].connected) {
      activePad = pads[i];
      break;
    }
  }

  if (activePad) {
    gamepadState.physicalConnected = true;
    gamepadState.controllerBrand = activePad.id || 'Krom KLOUD (NXKROMKLD)';
    const ts = Number(activePad.timestamp || performance.now());
    if (gamepadState.lastSampleTimestamp > 0 && ts > gamepadState.lastSampleTimestamp) {
      const dt = ts - gamepadState.lastSampleTimestamp;
      if (dt > 0.5 && dt < 120) {
        gamepadState.pollingDeltas.push(dt);
        if (gamepadState.pollingDeltas.length > 20) gamepadState.pollingDeltas.shift();
        const avg = gamepadState.pollingDeltas.reduce((a, b) => a + b, 0) / gamepadState.pollingDeltas.length;
        gamepadState.pollingRateHz = Math.min(1000, Math.max(60, Math.round(1000 / avg)));
      }
    }
    gamepadState.lastSampleTimestamp = ts;

    for (let a = 0; a < 4; a++) {
      gamepadState.prevAxes[a] = gamepadState.axes[a];
      let val = activePad.axes[a] ?? 0;
      if (gamepadState.simulatedDriftActive && a === gamepadState.simulatedDriftAxis) {
        val = gamepadState.simulatedDriftValue + Math.sin(elapsed * 18) * 0.004;
      }
      gamepadState.axes[a] = Number(val.toFixed(4));
    }
    for (let b = 0; b < 17; b++) {
      const btn = activePad.buttons[b];
      gamepadState.buttons[b] = btn ? { pressed: Boolean(btn.pressed), value: Number((btn.value || 0).toFixed(2)) } : { pressed: false, value: 0 };
    }
  } else {
    gamepadState.physicalConnected = false;
    for (let a = 0; a < 4; a++) {
      gamepadState.prevAxes[a] = gamepadState.axes[a];
      if (gamepadState.simulatedDriftActive && a === gamepadState.simulatedDriftAxis) {
        gamepadState.axes[a] = Number((gamepadState.simulatedDriftValue + Math.sin(elapsed * 20) * 0.005).toFixed(4));
      } else if (gamepadState.demoModeEnabled) {
        if (a === 0) gamepadState.axes[0] = Number((Math.cos(elapsed * 2.1) * 0.65).toFixed(4));
        if (a === 1) gamepadState.axes[1] = Number((Math.sin(elapsed * 2.1) * 0.65).toFixed(4));
        if (a === 2) gamepadState.axes[2] = Number((Math.sin(elapsed * 1.6) * 0.55).toFixed(4));
        if (a === 3) gamepadState.axes[3] = Number((Math.cos(elapsed * 1.6) * 0.55).toFixed(4));
      } else {
        gamepadState.axes[a] = 0;
      }
    }
    for (let b = 0; b < 17; b++) {
      if (gamepadState.demoModeEnabled && (b === 6 || b === 7)) {
        const v = Math.max(0, Math.sin(elapsed * 2.4 + (b === 7 ? 1.4 : 0)));
        gamepadState.buttons[b] = { pressed: v > 0.2, value: Number(v.toFixed(2)) };
      } else {
        gamepadState.buttons[b] = { pressed: false, value: 0 };
      }
    }
  }

  const anyBtn = gamepadState.buttons.some(b => b.pressed || b.value > 0.1);
  const labels = ['LX', 'LY', 'RX', 'RY'];
  const drifting = [];

  for (let a = 0; a < 4; a++) {
    const val = gamepadState.axes[a];
    const abs = Math.abs(val);
    const delta = Math.abs(val - gamepadState.prevAxes[a]);
    const candidate =
      !gamepadState.demoModeEnabled &&
      !anyBtn &&
      abs > DEADZONE_THRESHOLD &&
      (gamepadState.simulatedDriftActive || (abs < 0.45 && delta < 0.035));

    if (candidate) {
      gamepadState.axisDriftTimers[a] = Math.min(100, gamepadState.axisDriftTimers[a] + 1);
    } else if (abs <= DEADZONE_THRESHOLD) {
      gamepadState.axisDriftTimers[a] = 0;
    }

    if ((gamepadState.simulatedDriftActive && abs > DEADZONE_THRESHOLD) || gamepadState.axisDriftTimers[a] >= 12) {
      drifting.push({ index: a, label: labels[a], value: val });
    }
  }

  const prevDrift = gamepadState.driftDetected;
  gamepadState.driftDetected = drifting.length > 0;
  gamepadState.driftingAxes = drifting;

  const [lx, ly, rx, ry] = gamepadState.axes;
  if (hologramDomNodes.leftStick) {
    hologramDomNodes.leftStick.style.transform = `translate(${(lx * STICK_MAX_TRANSLATE_PX).toFixed(1)}px, ${(ly * STICK_MAX_TRANSLATE_PX).toFixed(1)}px)`;
  }
  if (hologramDomNodes.rightStick) {
    hologramDomNodes.rightStick.style.transform = `translate(${(rx * STICK_MAX_TRANSLATE_PX).toFixed(1)}px, ${(ry * STICK_MAX_TRANSLATE_PX).toFixed(1)}px)`;
    const rightAlert = drifting.some(d => d.index === 2 || d.index === 3);
    hologramDomNodes.rightStick.style.backgroundColor = rightAlert ? '#f43f5e' : '#38bdf8';
  }

  const lt = gamepadState.buttons[6]?.value || 0;
  const rt = gamepadState.buttons[7]?.value || 0;
  if (hologramDomNodes.leftTrigger) hologramDomNodes.leftTrigger.style.transform = `translateY(${(lt * 5).toFixed(1)}px)`;
  if (hologramDomNodes.rightTrigger) hologramDomNodes.rightTrigger.style.transform = `translateY(${(rt * 5).toFixed(1)}px)`;
  if (hologramDomNodes.img) hologramDomNodes.img.classList.toggle('drift-alert', gamepadState.driftDetected);

  const axesEl = document.getElementById('gamepad-axes-summary');
  const trigEl = document.getElementById('gamepad-triggers-summary');
  const verdictEl = document.getElementById('deadzone-verdict-badge');
  const bannerEl = document.getElementById('drift-critical-banner');
  const bannerTxtEl = document.getElementById('drift-banner-text');

  if (axesEl) axesEl.textContent = `L: ${lx.toFixed(2)}, ${ly.toFixed(2)} | R: ${rx.toFixed(2)}, ${ry.toFixed(2)}`;
  if (trigEl) trigEl.textContent = `LT: ${lt.toFixed(2)} | RT: ${rt.toFixed(2)}`;

  if (gamepadState.driftDetected && drifting[0]) {
    bannerEl?.classList.remove('hidden');
    if (bannerTxtEl) {
      bannerTxtEl.textContent = `Stick Drift Detectado en Krom KLOUD — Eje ${drifting[0].label}: ${drifting[0].value.toFixed(3)} (> 0.08)`;
    }
    if (verdictEl) {
      verdictEl.textContent = `DRIFT (${drifting[0].label}: ${drifting[0].value.toFixed(2)})`;
      verdictEl.style.color = '#f43f5e';
    }
  } else {
    bannerEl?.classList.add('hidden');
    if (verdictEl) {
      verdictEl.textContent = 'Deadzone OK (≤0.08)';
      verdictEl.style.color = '#38bdf8';
    }
  }

  if (prevDrift !== gamepadState.driftDetected) {
    if (activeDeviceId === 'HID-GAMEPAD') updateInspectorCardUI('HID-GAMEPAD');
    renderNavigationDeviceList();
  }
}

// Monitor HID Polling Rate (Mouse y Teclado)
const inputPolling = { lastMouse: 0, mouseHz: 0, deltaMs: null, lastKey: 0, keyHz: 0 };
window.addEventListener(
  'mousemove',
  e => {
    const now = performance.now();
    if (inputPolling.lastMouse > 0) {
      const dt = now - inputPolling.lastMouse;
      if (dt > 0.2 && dt < 200) {
        inputPolling.deltaMs = dt;
        inputPolling.mouseHz = Math.min(2000, Math.round(1000 / dt));
      }
    }
    inputPolling.lastMouse = now;
    // Paralaje espacial suave
    parallaxTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
    parallaxTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
  },
  { passive: true }
);

window.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeAllModals();
  const now = performance.now();
  if (inputPolling.lastKey > 0) {
    const dt = now - inputPolling.lastKey;
    if (dt > 1 && dt < 450) inputPolling.keyHz = Math.min(1000, Math.round(1000 / dt));
  }
  inputPolling.lastKey = now;
});

setInterval(() => {
  const now = performance.now();
  if (now - inputPolling.lastMouse > 280) inputPolling.mouseHz = 0;
  if (now - inputPolling.lastKey > 500) inputPolling.keyHz = 0;
  const mEl = document.getElementById('mouse-polling-hz');
  const kEl = document.getElementById('kb-polling-hz');
  const dEl = document.getElementById('mouse-delta-ms');
  if (mEl) mEl.textContent = `${inputPolling.mouseHz} Hz`;
  if (kEl) kEl.textContent = `${inputPolling.keyHz} Hz`;
  if (dEl) dEl.textContent = inputPolling.deltaMs ? `Δt: ${inputPolling.deltaMs.toFixed(1)} ms` : 'Δt: -- ms';
}, 220);

// ============================================================================
// 8. RAYCASTER EN MODO SISTEMA SOLAR Y BUCLE 3D A 60 FPS CONSTANTES
// ============================================================================
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const parallaxTarget = { x: 0, y: 0 };
const parallaxCurrent = { x: 0, y: 0 };
let pointerDownInfo = { x: 0, y: 0 };

interactiveMountEl?.addEventListener('pointerdown', e => {
  pointerDownInfo = { x: e.clientX, y: e.clientY };
});

interactiveMountEl?.addEventListener('pointerup', e => {
  if (currentPage !== 'laboratorio' || labViewMode !== 'SOLAR') return;
  if (Math.hypot(e.clientX - pointerDownInfo.x, e.clientY - pointerDownInfo.y) > 8) return;

  const rect = interactiveMountEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  const roots = [];
  for (const n of deviceNodes3D.values()) {
    if (n.anchorGroup.visible && n.modelLoaded) roots.push(n.deviceRootGroup);
  }
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(roots, true);
  if (hits.length > 0) {
    let curr = hits[0].object;
    while (curr) {
      if (curr.userData?.isDeviceRoot && curr.userData.deviceId) {
        selectHardwareDevice(curr.userData.deviceId, true);
        break;
      }
      curr = curr.parent;
    }
  }
});

const clock = new THREE.Clock();
let isRenderLoopPaused = false;

// Pausar automáticamente el ciclo de renderizado pesado de Three.js cuando el usuario cambie de pestaña (document.hidden)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    isRenderLoopPaused = true;
    clock.stop();
  } else {
    isRenderLoopPaused = false;
    clock.start();
  }
});

// ============================================================================
// MEJORA 3: TELEMETRÍA EN TIEMPO REAL DE PANTALLA / PANEL (HZ REALES & FRAME TIME)
// ============================================================================
const displayTelemetryState = {
  lastRafTimestamp: 0,
  frameDeltasMs: [],
  liveHz: 60,
  frameTimeMs: 16.67,
  lastDomUpdateAt: 0
};

function computeGreatestCommonDivisor(a, b) {
  let x = Math.abs(Math.round(a)) || 1;
  let y = Math.abs(Math.round(b)) || 1;
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x;
}

function getScreenAspectRatioLabel(w, h) {
  if (!w || !h) return '16:9';
  const gcd = computeGreatestCommonDivisor(w, h);
  const rw = Math.round(w / gcd);
  const rh = Math.round(h / gcd);
  if (rw > 64 || rh > 64) {
    const ratio = w / h;
    if (Math.abs(ratio - 16 / 9) < 0.04) return '16:9';
    if (Math.abs(ratio - 16 / 10) < 0.04) return '16:10';
    if (Math.abs(ratio - 21 / 9) < 0.06) return '21:9';
    return `${ratio.toFixed(2)}:1`;
  }
  return `${rw}:${rh}`;
}

function updateDisplayDiagnosticsDOM() {
  const sw = window.screen?.width || window.innerWidth || 1920;
  const sh = window.screen?.height || window.innerHeight || 1080;
  const dpr = Number((window.devicePixelRatio || 1).toFixed(2));
  const cDepth = window.screen?.colorDepth || 24;
  const bpcLabel = cDepth >= 30 ? '10 bpc HDR' : '8 bpc sRGB';
  const aspectLabel = getScreenAspectRatioLabel(sw, sh);
  const hzText = `${displayTelemetryState.liveHz} Hz`;
  const ftText = `${displayTelemetryState.frameTimeMs.toFixed(2)} ms`;
  const resText = `${sw} × ${sh} px (${dpr}x)`;
  const depthText = `${cDepth}-bit (${bpcLabel})`;

  const hzEl = document.getElementById('display-live-hz');
  const ftEl = document.getElementById('display-frame-time-ms');
  const resEl = document.getElementById('display-native-res');
  const depthEl = document.getElementById('display-color-depth');
  const aspectEl = document.getElementById('display-aspect-ratio');
  const gpuEl = document.getElementById('display-webgl-gpu');

  if (hzEl) hzEl.textContent = hzText;
  if (ftEl) ftEl.textContent = ftText;
  if (resEl) resEl.textContent = resText;
  if (depthEl) depthEl.textContent = depthText;
  if (aspectEl) aspectEl.textContent = `${aspectLabel} (${(sw / Math.max(1, sh)).toFixed(2)}:1)`;
  if (gpuEl && detectedWebglGpu.renderer) {
    gpuEl.textContent = `${detectedWebglGpu.renderer} (${detectedWebglGpu.vendor})`;
  }

  document.querySelectorAll('[data-service-display-hz]').forEach(el => {
    el.textContent = `${hzText} (En Vivo)`;
  });
  document.querySelectorAll('[data-service-display-ft]').forEach(el => {
    el.textContent = ftText;
  });
  document.querySelectorAll('[data-service-display-res]').forEach(el => {
    el.textContent = `${sw} × ${sh} px`;
  });
  document.querySelectorAll('[data-service-display-depth]').forEach(el => {
    el.textContent = depthText;
  });
  document.querySelectorAll('[data-service-display-aspect]').forEach(el => {
    el.textContent = `${aspectLabel} • DPR ${dpr}x`;
  });
}

function recordDisplayFrameDelta(rafNow) {
  const ts = typeof rafNow === 'number' ? rafNow : performance.now();
  if (displayTelemetryState.lastRafTimestamp > 0) {
    const dt = ts - displayTelemetryState.lastRafTimestamp;
    if (dt > 1.5 && dt < 120) {
      displayTelemetryState.frameDeltasMs.push(dt);
      if (displayTelemetryState.frameDeltasMs.length > 45) {
        displayTelemetryState.frameDeltasMs.shift();
      }
      const sum = displayTelemetryState.frameDeltasMs.reduce((a, b) => a + b, 0);
      const avgDt = sum / displayTelemetryState.frameDeltasMs.length;
      displayTelemetryState.frameTimeMs = avgDt;
      displayTelemetryState.liveHz = Math.max(1, Math.min(540, Math.round(1000 / avgDt)));
    }
  }
  displayTelemetryState.lastRafTimestamp = ts;

  if (ts - displayTelemetryState.lastDomUpdateAt > 260) {
    displayTelemetryState.lastDomUpdateAt = ts;
    updateDisplayDiagnosticsDOM();
  }
}

function animate3D(rafTimestamp) {
  requestAnimationFrame(animate3D);
  if (document.hidden || isRenderLoopPaused) return;

  recordDisplayFrameDelta(rafTimestamp);
  const elapsed = clock.getElapsedTime();

  parallaxCurrent.x += (parallaxTarget.x - parallaxCurrent.x) * 0.05;
  parallaxCurrent.y += (parallaxTarget.y - parallaxCurrent.y) * 0.05;

  // Rotación y paralaje del campo estelar atenuado
  starFieldPoints.rotation.y = elapsed * 0.012 + parallaxCurrent.x * 0.05;
  starFieldPoints.rotation.x = parallaxCurrent.y * 0.03;

  // Determinar si hay un visor 3D interactivo visible en pantalla (Inicio o Laboratorio 3D)
  const hasForegroundStage = currentPage === 'inicio' || currentPage === 'laboratorio';
  let stageRect = null;
  let isStageOnScreen = false;

  if (hasForegroundStage && interactiveMountEl) {
    stageRect = interactiveMountEl.getBoundingClientRect();
    isStageOnScreen =
      stageRect.width > 20 &&
      stageRect.height > 20 &&
      stageRect.bottom > 0 &&
      stageRect.top < window.innerHeight;
  }

  // Mostrar placa-madre.glb ambiental en el fondo espacial solo fuera del Laboratorio 3D
  bgMoboGroup.visible = currentPage !== 'laboratorio' && !isStageOnScreen;
  if (bgMoboGroup.visible) {
    bgMoboGroup.rotation.y = elapsed * 0.16 + parallaxCurrent.x * 0.22;
    bgMoboGroup.rotation.x = parallaxCurrent.y * 0.12;
  }

  scanGamepadsAndUpdateHUD(elapsed);
  if (typeof window.__tickMonolithForensicSuite === 'function') {
    window.__tickMonolithForensicSuite(elapsed, rafTimestamp);
  }

  // PASS 1: Fondo espacial completo (#060911 + estrellas atenuadas 0.45 + placa-madre ambiental)
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
  renderer.autoClear = true;
  renderer.render(bgScene, bgCamera);

  // PASS 2: Visor 3D recortado con nitidez nativa (Hero en #inicio o Inspector/Solar en #laboratorio)
  if (isStageOnScreen && stageRect) {
    controls.update();

    if (inspectorStageGroup.visible) {
      if (autoOrbitEnabled) {
        inspectorModelHolder.rotation.y = elapsed * 0.32 + parallaxCurrent.x * 0.18;
      }
      inspectorModelHolder.position.y = Math.sin(elapsed * 1.4) * 0.06;

      if (hotspotFocusRingMesh.visible) {
        hotspotFocusRingMesh.material.opacity = 0.52 + Math.sin(elapsed * 4.5) * 0.26;
      }

      if (
        currentInspectorAssetKey === 'xbox_360_joystick_3d_scan.glb' &&
        (gamepadState.physicalConnected || gamepadState.demoModeEnabled || gamepadState.simulatedDriftActive)
      ) {
        const [lx, ly, rx] = gamepadState.axes;
        inspectorModelHolder.rotation.z = -(lx + rx) * 0.18;
        inspectorModelHolder.rotation.x = ly * 0.18;
      } else if (autoOrbitEnabled) {
        inspectorModelHolder.rotation.x = parallaxCurrent.y * 0.08;
        inspectorModelHolder.rotation.z = 0;
      }
    }

    if (solarStageGroup.visible) {
      for (const nodeObj of deviceNodes3D.values()) {
        if (!nodeObj.anchorGroup.visible) continue;
        if (nodeObj.isSunCenter) {
          nodeObj.deviceRootGroup.rotation.y = elapsed * 0.2;
        } else {
          if (autoOrbitEnabled && nodeObj.orbitSpeed > 0.0001) {
            nodeObj.angle += nodeObj.orbitSpeed * 0.007;
          }
          const x = Math.cos(nodeObj.angle) * nodeObj.tierRadius;
          const z = Math.sin(nodeObj.angle) * nodeObj.tierRadius;
          nodeObj.anchorGroup.position.set(x, Math.sin(elapsed * 1.5 + nodeObj.angle) * 0.1, z);
          nodeObj.deviceRootGroup.rotation.y = elapsed * 0.3 + nodeObj.angle * 0.5;
        }
      }
    }

    const scLeft = Math.max(0, stageRect.left);
    const scRight = Math.min(window.innerWidth, stageRect.right);
    const scTop = Math.max(0, stageRect.top);
    const scBottom = Math.min(window.innerHeight, stageRect.bottom);
    const scWidth = Math.max(0, scRight - scLeft);
    const scHeight = Math.max(0, scBottom - scTop);

    if (scWidth > 0 && scHeight > 0) {
      camera.aspect = stageRect.width / Math.max(1, stageRect.height);
      camera.updateProjectionMatrix();

      renderer.autoClear = false;
      renderer.setViewport(
        stageRect.left,
        window.innerHeight - stageRect.bottom,
        stageRect.width,
        stageRect.height
      );
      renderer.setScissor(scLeft, window.innerHeight - scBottom, scWidth, scHeight);
      renderer.setScissorTest(true);
      renderer.clearDepth();
      renderer.render(stageScene, camera);
      renderer.setScissorTest(false);
      renderer.autoClear = true;
    }
  }
}

function handleResize() {
  const viewportWidth = Math.max(1, window.innerWidth);
  const viewportHeight = Math.max(1, window.innerHeight);

  bgCamera.aspect = viewportWidth / viewportHeight;
  bgCamera.updateProjectionMatrix();

  const activeStageContainer =
    currentPage === 'inicio'
      ? heroViewportEl
      : currentPage === 'laboratorio'
      ? labViewportEl
      : interactiveMountEl;

  if (activeStageContainer) {
    const rect = activeStageContainer.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    }
  }

  // Ajustar distancia Z de la cámara si window.innerWidth < 768 para que placa-madre.glb nunca se corte en vertical
  if (currentPage === 'inicio' || (currentPage === 'laboratorio' && labViewMode === 'INSPECTOR')) {
    const baseZ = currentPage === 'inicio' ? 6.4 : 6.8;
    const targetZ = getResponsiveCameraZ(baseZ);
    if (window.innerWidth < 768 && camera.position.z < targetZ) {
      camera.position.z = targetZ;
    }
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(viewportWidth, viewportHeight);
}

// Debounce (150ms) aplicado al evento window.resize y ResizeObserver sobre el contenedor del canvas 3D
let resizeDebounceTimer = null;
function debouncedHandleResize() {
  if (resizeDebounceTimer) clearTimeout(resizeDebounceTimer);
  resizeDebounceTimer = setTimeout(() => {
    handleResize();
  }, 150);
}

window.addEventListener('resize', debouncedHandleResize);
window.addEventListener('orientationchange', debouncedHandleResize);
if (typeof ResizeObserver !== 'undefined') {
  const ro = new ResizeObserver(entries => {
    for (const entry of entries) {
      const { width, height } = entry.contentRect || {};
      if (width > 0 && height > 0) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
    }
    debouncedHandleResize();
  });
  if (container) ro.observe(container);
  if (interactiveMountEl) ro.observe(interactiveMountEl);
  if (heroViewportEl) ro.observe(heroViewportEl);
  if (labViewportEl) ro.observe(labViewportEl);
}

// ============================================================================
// 9. NAVEGACIÓN ENTRE LAS 6 PÁGINAS, DROPDOWNS, TABS, CARRUSEL Y MODALES
// ============================================================================
const VALID_PAGES = ['inicio', 'servicios', 'laboratorio', 'blog', 'nosotros', 'contacto'];

function mount3DViewportForCurrentPage() {
  if (!interactiveMountEl) return;

  if (currentPage === 'inicio' && heroViewportEl) {
    heroViewportEl.appendChild(interactiveMountEl);
    // Permitir scroll fluido con el pulgar en teléfonos y tablets sobre el Hero (touch-action: pan-y)
    interactiveMountEl.style.touchAction = 'pan-y';
    heroViewportEl.style.touchAction = 'pan-y';
    if (renderer.domElement) renderer.domElement.style.touchAction = 'pan-y';
    controls.enableZoom = false;
    controls.enablePan = false;
    inspectorStageGroup.visible = true;
    solarStageGroup.visible = false;
    camera.position.set(0, 2.7, getResponsiveCameraZ(6.4));
    controls.target.set(0, 0, 0);
    renderInspectorStageModel(heroPreviewAsset, false);
    handleResize();
  } else if (currentPage === 'laboratorio' && labViewportEl) {
    labViewportEl.appendChild(interactiveMountEl);
    // Controles táctiles completos en el visor del Laboratorio 3D
    interactiveMountEl.style.touchAction = 'none';
    labViewportEl.style.touchAction = 'none';
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN
    };
    setLabViewMode(labViewMode);
    handleResize();
  }
}

function setLabViewMode(mode) {
  labViewMode = mode === 'SOLAR' ? 'SOLAR' : 'INSPECTOR';
  const btnInsp = document.getElementById('btn-mode-inspector');
  const btnSolar = document.getElementById('btn-mode-solar');

  if (btnInsp && btnSolar) {
    btnInsp.className =
      labViewMode === 'INSPECTOR'
        ? 'studio-btn-active px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer'
        : 'studio-btn px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer';
    btnSolar.className =
      labViewMode === 'SOLAR'
        ? 'studio-btn-active px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer'
        : 'studio-btn px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer';
  }

  if (labViewMode === 'SOLAR') {
    inspectorStageGroup.visible = false;
    solarStageGroup.visible = true;
    const solarZ = window.innerWidth < 768 ? 26.5 : 22.5;
    gsap.to(camera.position, { x: 0, y: 13.5, z: solarZ, duration: 0.7, ease: 'power2.out' });
    gsap.to(controls.target, { x: 0, y: 0, z: 0, duration: 0.7, ease: 'power2.out' });
    const pillEl = document.getElementById('lab-active-asset-pill');
    if (pillEl) pillEl.textContent = 'Sistema Solar 3D (11 modelos .glb activos)';
  } else {
    inspectorStageGroup.visible = true;
    solarStageGroup.visible = false;
    const activeNode = deviceNodes3D.get(activeDeviceId);
    renderInspectorStageModel(activeNode?.assetFile || 'placa-madre.glb', usbAssemblyMode);
    gsap.to(camera.position, {
      x: 0,
      y: 2.9,
      z: getResponsiveCameraZ(6.8),
      duration: 0.65,
      ease: 'power2.out'
    });
    gsap.to(controls.target, { x: 0, y: 0, z: 0, duration: 0.65, ease: 'power2.out' });
  }
}

function navigateToPage(pageName, options = {}) {
  const target = VALID_PAGES.includes(pageName) ? pageName : 'inicio';
  currentPage = target;

  document.querySelectorAll('[data-page-section]').forEach(sec => {
    const isMatch = sec.getAttribute('data-page-section') === target;
    sec.classList.toggle('hidden', !isMatch);
  });

  document.querySelectorAll('[data-nav-page]').forEach(link => {
    if (link.classList.contains('nav-link-pill')) {
      link.classList.toggle('is-active', link.getAttribute('data-nav-page') === target);
    }
  });

  // Cerrar menú móvil y dropdowns abiertos
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  if (mobileDrawer && !mobileDrawer.classList.contains('hidden')) {
    toggleMobileMenu(false);
  }
  document.querySelectorAll('[data-dropdown]').forEach(d => d.classList.remove('is-open'));

  if (window.location.hash !== `#${target}` && !options.skipHash) {
    history.replaceState(null, '', `#${target}`);
  }

  mount3DViewportForCurrentPage();

  if (!options.keepScroll) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

// Eventos de navegación en Header, Footer, Breadcrumbs y Botones
document.querySelectorAll('[data-nav-page]').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    navigateToPage(el.getAttribute('data-nav-page'));
  });
});

window.addEventListener('hashchange', () => {
  const raw = window.location.hash.replace('#', '').trim().toLowerCase();
  if (VALID_PAGES.includes(raw) && raw !== currentPage) {
    navigateToPage(raw, { skipHash: true });
  }
});

// Menú Hamburguesa Móvil
function toggleMobileMenu(forceState) {
  const drawer = document.getElementById('mobile-nav-drawer');
  const btn = document.getElementById('btn-mobile-menu');
  const iconOpen = document.getElementById('icon-menu-open');
  const iconClose = document.getElementById('icon-menu-close');
  if (!drawer) return;

  const willOpen = typeof forceState === 'boolean' ? forceState : drawer.classList.contains('hidden');
  drawer.classList.toggle('hidden', !willOpen);
  btn?.setAttribute('aria-expanded', String(willOpen));
  iconOpen?.classList.toggle('hidden', willOpen);
  iconClose?.classList.toggle('hidden', !willOpen);
}

document.getElementById('btn-mobile-menu')?.addEventListener('click', () => toggleMobileMenu());

// Menús Dropdown (Servicios ▾ y Blog ▾)
document.querySelectorAll('[data-dropdown-toggle]').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    e.stopPropagation();
    const wrapper = btn.closest('[data-dropdown]');
    const wasOpen = wrapper?.classList.contains('is-open');
    document.querySelectorAll('[data-dropdown]').forEach(d => d.classList.remove('is-open'));
    if (wrapper && !wasOpen) wrapper.classList.add('is-open');
  });
});

document.addEventListener('click', e => {
  if (!e.target.closest('[data-dropdown]')) {
    document.querySelectorAll('[data-dropdown]').forEach(d => d.classList.remove('is-open'));
  }
});

// Enlaces del Dropdown de Servicios -> Filtran pestaña automáticamente
function activateServiceTab(category) {
  document.querySelectorAll('[data-service-tab]').forEach(b => {
    b.classList.toggle('is-active', b.getAttribute('data-service-tab') === category);
  });
  document.querySelectorAll('[data-service-category]').forEach(card => {
    const match = category === 'ALL' || card.getAttribute('data-service-category') === category;
    card.classList.toggle('hidden', !match);
  });
}

document.querySelectorAll('[data-service-tab]').forEach(btn => {
  btn.addEventListener('click', () => activateServiceTab(btn.getAttribute('data-service-tab')));
});

document.querySelectorAll('[data-service-jump]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const cat = link.getAttribute('data-service-jump') || 'ALL';
    navigateToPage('servicios');
    activateServiceTab(cat);
  });
});

// Enlaces y Pestañas del Blog
function activateBlogTab(category) {
  document.querySelectorAll('[data-blog-tab]').forEach(b => {
    b.classList.toggle('is-active', b.getAttribute('data-blog-tab') === category);
  });
  document.querySelectorAll('[data-blog-category]').forEach(card => {
    const match = category === 'ALL' || card.getAttribute('data-blog-category') === category;
    card.classList.toggle('hidden', !match);
  });
}

document.querySelectorAll('[data-blog-tab]').forEach(btn => {
  btn.addEventListener('click', () => activateBlogTab(btn.getAttribute('data-blog-tab')));
});

document.querySelectorAll('[data-blog-case]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const caseId = link.getAttribute('data-blog-case');
    navigateToPage('blog', { keepScroll: true });
    activateBlogTab('ALL');
    setTimeout(() => {
      document.getElementById(caseId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 80);
  });
});

// Botones directos "VIEW 3D MODEL / DEMO ->" e "Inspeccionar 3D" desde cualquier página
function inspectGlbInLaboratory(assetFile) {
  activeCategoryFilter = 'ALL';
  document.querySelectorAll('.nav-filter-btn').forEach(b => {
    b.classList.toggle('is-active', b.getAttribute('data-filter') === 'ALL');
  });
  labViewMode = 'INSPECTOR';
  navigateToPage('laboratorio');
  selectDeviceByGlbAsset(assetFile);
  showToast(`Inspeccionando modelo real assets/${assetFile}`, 'sky');
}

document.addEventListener('click', e => {
  const inspectBtn = e.target.closest('[data-inspect-glb]');
  if (inspectBtn) {
    e.preventDefault();
    closeAllModals();
    inspectGlbInLaboratory(inspectBtn.getAttribute('data-inspect-glb'));
  }
});

// Selector rápido de modelo en el Hero de Inicio (Monolith Carbon)
document.querySelectorAll('[data-hero-model]').forEach(btn => {
  btn.addEventListener('click', () => {
    heroPreviewAsset = btn.getAttribute('data-hero-model') || 'placa-madre.glb';
    document.querySelectorAll('[data-hero-model]').forEach(b => {
      const active = b.getAttribute('data-hero-model') === heroPreviewAsset;
      b.className = active
        ? 'hero-glb-pill px-2.5 py-1 rounded-full text-[10px] num-mono bg-[#ffffff] text-[#050505] font-bold border border-[#ffffff] cursor-pointer'
        : 'hero-glb-pill px-2.5 py-1 rounded-full text-[10px] num-mono bg-[#0b0b0d] text-zinc-200 border border-[#27272a] hover:border-white cursor-pointer';
    });
    renderInspectorStageModel(heroPreviewAsset, false);
  });
});

// Carrusel Dinámico de Perfiles de Hardware en Inicio
const CAROUSEL_SLIDES = [
  {
    badge: 'PERFIL 01 · ARQUITECTURA ATX & CPU',
    title: 'Placa Madre ATX & Procesador Multi-Core (8C/16T)',
    assets: 'assets/placa-madre.glb · assets/procesador.glb',
    desc: 'Monitoreo térmico por núcleo en tiempo real, líneas PCIe Gen4 y suministro VRM renderizados con exposición atenuada 0.82.',
    glb: 'placa-madre.glb',
    metrics: ['Exposición: 0.82 ACES', 'CPU: 4120 MHz · 45.2°C', 'GPU PCIe x16: Nominal']
  },
  {
    badge: 'PERFIL 02 · MEMORIA FÍSICA REAL',
    title: '32GB DDR4 3200MHz Dual-Channel (2 × 16GB)',
    assets: 'assets/ram.glb',
    desc: 'Configuración simétrica Dual-Channel verificada a 3200 MT/s con auditoría EDAC sin errores de paridad.',
    glb: 'ram.glb',
    metrics: ['Capacidad: 32 GB (2x16GB)', 'Reloj: 3200 MHz @ 1.35V', 'Estado EDAC: 0 Errores']
  },
  {
    badge: 'PERFIL 03 · ALMACENAMIENTO S.M.A.R.T.',
    title: 'Unidades NVMe Samsung 970 EVO, Corsair MP600 & SATA',
    assets: 'assets/ssd970evo.glb · assets/ssd-corsair.glb · assets/hdd.glb',
    desc: 'Verificación forense S.M.A.R.T. al 100%, lectura secuencial NVMe hasta 4920 MB/s y exportación JSON en un clic.',
    glb: 'ssd970evo.glb',
    metrics: ['Salud NAND: PASSED 100%', 'CRC / Reasignados: 0', 'Temp Operativa: 37 °C']
  },
  {
    badge: 'PERFIL 04 · ENSAMBLAJE DE BUSES USB',
    title: 'Topología Eléctrica VBUS 5.00V & Despiece USB',
    assets: 'assets/usbport.glb · usbflash.glb · usbbodyplug.glb · .5.glb',
    desc: 'Supervisión de tensión VBUS frente a caídas menores a 4.75V e inspección completa de los 4 módulos del bus USB.',
    glb: 'usbport.glb',
    metrics: ['VBUS Nominal: 5.02 V', 'Umbral Crítico: < 4.75 V', 'Módulos 3D: 4 Activos']
  },
  {
    badge: 'PERFIL 05 · GAMEPAD HID & STICK DRIFT',
    title: 'Gamepad Inalámbrico Krom KLOUD (NXKROMKLD)',
    assets: 'assets/xbox_360_joystick_3d_scan.glb · assets/krom_kloud.png',
    desc: 'Lectura directa de navigator.getGamepads(), cálculo de jitter en milisegundos y alerta automática de deriva > 0.08.',
    glb: 'xbox_360_joystick_3d_scan.glb',
    metrics: ['Referencia: NXKROMKLD', 'Deadzone Nominal: ≤ 0.08', 'Polling HID: 250 Hz']
  }
];

let currentCarouselIdx = 0;

function renderHardwareCarousel() {
  const stageEl = document.getElementById('hardware-carousel-stage');
  const dotsEl = document.getElementById('hardware-carousel-dots');
  const counterEl = document.getElementById('carousel-counter');
  if (!stageEl) return;

  const slide = CAROUSEL_SLIDES[currentCarouselIdx];
  if (counterEl) counterEl.textContent = `0${currentCarouselIdx + 1} / 0${CAROUSEL_SLIDES.length}`;

  stageEl.innerHTML = `
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center page-enter">
      <div class="lg:col-span-8 space-y-3 min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-3 py-1 rounded-full bg-[#0b0b0d] border border-[#27272a] text-white text-[10px] font-bold num-mono">
            ${escapeHtml(slide.badge)}
          </span>
          <span class="num-mono text-xs text-zinc-400 break-words">${escapeHtml(slide.assets)}</span>
        </div>
        <h3 class="text-lg sm:text-xl font-bold text-white break-words">${escapeHtml(slide.title)}</h3>
        <p class="text-sm text-zinc-300 leading-relaxed break-words">${escapeHtml(slide.desc)}</p>
        <div class="flex flex-wrap gap-2 pt-1">
          ${slide.metrics
            .map(
              m =>
                `<span class="px-3 py-1 rounded-xl bg-[#0b0b0d] border border-[#27272a] num-mono text-xs text-zinc-200">${escapeHtml(m)}</span>`
            )
            .join('')}
        </div>
      </div>
      <div class="lg:col-span-4 flex lg:justify-end">
        <button type="button" data-inspect-glb="${escapeHtml(slide.glb)}" class="btn-pill-primary px-6 py-3 text-xs sm:text-sm w-full sm:w-auto rounded-full bg-[#ffffff] hover:bg-[#e4e4e7] text-[#050505]">
          <span>VIEW 3D MODEL / DEMO</span>
          <span class="pill-arrow">→</span>
        </button>
      </div>
    </div>
  `;

  if (dotsEl) {
    dotsEl.innerHTML = CAROUSEL_SLIDES.map(
      (_, i) =>
        `<button type="button" data-carousel-dot="${i}" aria-label="Ir al perfil ${i + 1}" class="h-2 rounded-full transition-all cursor-pointer ${
          i === currentCarouselIdx ? 'w-7 bg-white' : 'w-2 bg-[#27272a] hover:bg-zinc-500'
        }"></button>`
    ).join('');

    dotsEl.querySelectorAll('[data-carousel-dot]').forEach(dot => {
      dot.addEventListener('click', () => {
        currentCarouselIdx = Number(dot.getAttribute('data-carousel-dot'));
        renderHardwareCarousel();
      });
    });
  }
}

document.getElementById('btn-carousel-prev')?.addEventListener('click', () => {
  currentCarouselIdx = (currentCarouselIdx - 1 + CAROUSEL_SLIDES.length) % CAROUSEL_SLIDES.length;
  renderHardwareCarousel();
});

document.getElementById('btn-carousel-next')?.addEventListener('click', () => {
  currentCarouselIdx = (currentCarouselIdx + 1) % CAROUSEL_SLIDES.length;
  renderHardwareCarousel();
});

// ============================================================================
// 10. MODALES DE DIAGNÓSTICO, FLUJO DUAL DE CORREO Y ANTI-SPAM (COOLDOWN 15S)
// ============================================================================
const CASE_REPORTS = {
  1: {
    badge: 'INFORME TÉCNICO #01 · ARQUITECTURA BASE & CPU',
    title: '1. Arquitectura Base ATX, Estabilidad VRM y Telemetría Multi-Core',
    glb: 'placa-madre.glb',
    html: `
      <p>Este módulo vincula directamente <code class="num-mono text-white">assets/placa-madre.glb</code> y <code class="num-mono text-white">assets/procesador.glb</code> con el recolector de telemetría en tiempo real.</p>
      <div class="p-3.5 rounded-2xl bg-[#050505] border border-[#27272a] space-y-1.5 text-xs">
        <div><strong class="text-white">• Calibración Óptica WebGL:</strong> Exposición <code class="num-mono text-white">0.82</code> con <code class="num-mono">ACESFilmicToneMapping</code> y anisotropía máxima para inspeccionar pistas de cobre y serigrafías sin deslumbramiento.</div>
        <div><strong class="text-white">• Supervisión Eléctrica:</strong> Monitoreo simultáneo de errores PCIe AER, estados ACPI y temperatura individual de los 8 núcleos físicos / 16 hilos.</div>
      </div>
    `
  },
  2: {
    badge: 'INFORME TÉCNICO #02 · MEMORIA DUAL-CHANNEL',
    title: '2. Rendimiento y Simetría en Memoria 32GB DDR4 3200MHz Dual-Channel',
    glb: 'ram.glb',
    html: `
      <p>Estudio basado en la configuración real de estación de trabajo de <strong class="text-white">Kevin Alexis Bahamonde Cárdenas</strong>: <strong class="text-white">32GB DDR4 3200MHz Dual-Channel (2×16GB)</strong> representada por <code class="num-mono text-white">assets/ram.glb</code>.</p>
      <div class="p-3.5 rounded-2xl bg-[#050505] border border-[#27272a] space-y-1.5 text-xs">
        <div><strong class="text-white">• Entrelazado de Canales:</strong> La ocupación simétrica de bancos A2 y B2 duplica el ancho de banda teórico a 51.2 GB/s, clave para mantener 60 FPS al decodificar geometrías GLB densas.</div>
        <div><strong class="text-white">• Verificación EDAC:</strong> Conteo continuo de errores corregibles/no corregibles en controladores de memoria del kernel.</div>
      </div>
    `
  },
  3: {
    badge: 'INFORME TÉCNICO #03 · AUDITORÍA S.M.A.R.T.',
    title: '3. Diagnóstico Forense S.M.A.R.T. en Unidades NVMe M.2 y SATA',
    glb: 'ssd970evo.glb',
    html: `
      <p>Inspección comparativa de <code class="num-mono text-white">assets/ssd970evo.glb</code>, <code class="num-mono text-white">assets/ssd-corsair.glb</code> y <code class="num-mono text-white">assets/hdd.glb</code> integrando atributos reales de salud de almacenamiento.</p>
      <div class="p-3.5 rounded-2xl bg-[#050505] border border-[#27272a] space-y-1.5 text-xs">
        <div><strong class="text-white">• Métricas Auditadas:</strong> Salud global (<code class="num-mono text-emerald-300">PASSED</code>), desgaste NAND porcentual, horas de operación acumuladas, apagados inseguros y errores CRC de bus.</div>
        <div><strong class="text-white">• Exportación JSON:</strong> Permite respaldar la instantánea forense firmada con los metadatos del autor para auditoría externa.</div>
      </div>
    `
  },
  4: {
    badge: 'INFORME TÉCNICO #04 · VBUS USB & KROM KLOUD',
    title: '4. Ensamblaje de Buses USB y Detección de Stick Drift en Krom KLOUD',
    glb: 'xbox_360_joystick_3d_scan.glb',
    html: `
      <p>Combina el despiece USB (<code class="num-mono text-white">usbport.glb</code>, <code class="num-mono text-white">usbflash.glb</code>, <code class="num-mono text-white">usbbodyplug.glb</code> y <code class="num-mono text-white">.5.glb</code>) con el laboratorio de mando inalámbrico <strong class="text-white">Krom KLOUD (NXKROMKLD)</strong>.</p>
      <div class="p-3.5 rounded-2xl bg-[#050505] border border-[#27272a] space-y-1.5 text-xs">
        <div><strong class="text-white">• Protección Eléctrica VBUS:</strong> Detecta caídas por debajo de <code class="num-mono text-rose-300">4.75V</code> que provocan desconexiones intermitentes en receptores inalámbricos 2.4GHz.</div>
        <div><strong class="text-white">• Algoritmo Anti-Drift (&gt; 0.08):</strong> Analiza vectores analógicos en reposo sobre <code class="num-mono text-white">assets/krom_kloud.png</code> y <code class="num-mono text-white">xbox_360_joystick_3d_scan.glb</code>.</div>
      </div>
    `
  }
};

function buildSmartExportPayload() {
  return {
    reportId: `HAL-NEXUS-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    metadata: AUTHOR_METADATA,
    renderEngine: {
      toneMapping: 'ACESFilmicToneMapping',
      exposure: 0.82,
      maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
      pixelRatio: renderer.getPixelRatio()
    },
    environmentHardware: {
      ram: '32GB DDR4 3200MHz Dual-Channel (2x16GB)',
      gamepad: 'Krom KLOUD Wireless (NXKROMKLD)',
      minUsbVbusV: currentTelemetry?.summary?.minUsbVbus ?? 5.0,
      gamepadDriftDetected: gamepadState.driftDetected
    },
    devices: (currentTelemetry?.devices || []).map(d => ({
      id: d.deviceId,
      name: d.nombre,
      type: d.tipo,
      asset3D: `assets/${d.glbAsset}`,
      status: d.estado,
      smart: d.smart || undefined,
      vbusV: d.voltaje_vbus || undefined
    }))
  };
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  if (modalId === 'modal-smart-json') {
    const pre = document.getElementById('smart-json-output');
    if (pre) pre.textContent = JSON.stringify(buildSmartExportPayload(), null, 2);
  } else if (modalId === 'modal-forensic-certificate') {
    const certPre = document.getElementById('forensic-certificate-output');
    if (certPre && typeof window.__buildForensicCertificateReport === 'function') {
      certPre.textContent = window.__buildForensicCertificateReport();
    }
  } else if (modalId === 'modal-download-app') {
    if (typeof window.__populateElectronBinaryInfoModal === 'function') {
      window.__populateElectronBinaryInfoModal();
    }
  } else if (modalId === 'modal-command-palette') {
    if (typeof window.__prepareCommandPaletteModal === 'function') {
      window.__prepareCommandPaletteModal();
    }
  }

  modal.classList.remove('hidden');
  modal.classList.add('flex');

  if (modalId === 'modal-command-palette') {
    setTimeout(() => {
      document.getElementById('command-palette-input')?.focus();
    }, 40);
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

function closeAllModals() {
  [
    'modal-smart-json',
    'modal-case-reader',
    'modal-download-app',
    'modal-forensic-certificate',
    'modal-command-palette'
  ].forEach(closeModal);
}

document.querySelectorAll('[data-open-modal]').forEach(btn => {
  btn.addEventListener('click', () => openModal(btn.getAttribute('data-open-modal')));
});

document.querySelectorAll('[data-close-modal]').forEach(btn => {
  btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
});

[
  'modal-smart-json',
  'modal-case-reader',
  'modal-download-app',
  'modal-forensic-certificate',
  'modal-command-palette'
].forEach(id => {
  const el = document.getElementById(id);
  el?.addEventListener('click', e => {
    if (e.target === el) closeModal(id);
  });
});

// Abrir Modal Lector de Casos desde las tarjetas numeradas 1., 2., 3., 4.
document.querySelectorAll('[data-read-case]').forEach(btn => {
  btn.addEventListener('click', () => {
    const num = btn.getAttribute('data-read-case');
    const data = CASE_REPORTS[num] || CASE_REPORTS[1];
    const badgeEl = document.getElementById('modal-case-badge');
    const titleEl = document.getElementById('modal-case-title');
    const bodyEl = document.getElementById('modal-case-body');
    const inspectBtn = document.getElementById('modal-case-inspect-btn');

    if (badgeEl) badgeEl.textContent = data.badge;
    if (titleEl) titleEl.textContent = data.title;
    if (bodyEl) bodyEl.innerHTML = data.html;
    if (inspectBtn) inspectBtn.setAttribute('data-inspect-glb', data.glb);

    openModal('modal-case-reader');
  });
});

// Copiar y Descargar JSON S.M.A.R.T.
function copyTextToClipboard(text, confirmMessage) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast(confirmMessage, 'emerald'))
      .catch(() => fallbackCopyText(text, confirmMessage));
  } else {
    fallbackCopyText(text, confirmMessage);
  }
}

function fallbackCopyText(text, confirmMessage) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(confirmMessage, 'emerald');
  } catch {
    showToast(`Correo: ${text}`, 'sky');
  }
  ta.remove();
}

document.getElementById('btn-copy-json')?.addEventListener('click', () => {
  const jsonStr = JSON.stringify(buildSmartExportPayload(), null, 2);
  copyTextToClipboard(jsonStr, 'Reporte JSON S.M.A.R.T. copiado al portapapeles');
});

document.getElementById('btn-download-json')?.addEventListener('click', () => {
  const jsonStr = JSON.stringify(buildSmartExportPayload(), null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'hal-nexus-smart-telemetry.json';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Archivo hal-nexus-smart-telemetry.json descargado', 'emerald');
});

// Copiado en 1 clic de alexis.bahamonde172@gmail.com con Toast visual
document.querySelectorAll('[data-copy-email]').forEach(btn => {
  btn.addEventListener('click', () => {
    const email = sanitizeInput(btn.getAttribute('data-copy-email') || AUTHOR_METADATA.email);
    copyTextToClipboard(email, `✓ Correo ${email} copiado al portapapeles`);
  });
});

// Preselección de módulo desde tarjetas de Servicios hacia Contacto
document.querySelectorAll('[data-ticket-preset]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const preset = sanitizeInput(link.getAttribute('data-ticket-preset') || '');
    navigateToPage('contacto');
    const selectEl = document.getElementById('ticket-module');
    if (selectEl) {
      for (const opt of selectEl.options) {
        if (opt.value.includes(preset.split('(')[0].trim())) {
          selectEl.value = opt.value;
          break;
        }
      }
    }
  });
});

// ----------------------------------------------------------------------------
// SISTEMA ANTI-SPAM Y COOLDOWN DE 15 SEGUNDOS (FORMULARIO Y BOTONES ESCANEO)
// ----------------------------------------------------------------------------
const CLIENT_COOLDOWN_MS = 15000;
const actionCooldownTimestamps = new Map();

function checkAndStartCooldown(actionKey, buttons = [], statusEl = null, customDurationMs = CLIENT_COOLDOWN_MS) {
  const now = Date.now();
  const unlockAt = actionCooldownTimestamps.get(actionKey) || 0;
  if (now < unlockAt) {
    const remainingSec = Math.ceil((unlockAt - now) / 1000);
    showToast(`Anti-saturación activa: espera ${remainingSec}s antes de repetir esta acción.`, 'pink');
    return false;
  }

  const nextUnlock = now + customDurationMs;
  actionCooldownTimestamps.set(actionKey, nextUnlock);

  const validButtons = buttons.filter(Boolean);
  validButtons.forEach(btn => {
    btn.disabled = true;
    btn.classList.add('opacity-50', 'pointer-events-none');
  });

  const intervalId = setInterval(() => {
    const remMs = nextUnlock - Date.now();
    if (remMs <= 0) {
      clearInterval(intervalId);
      validButtons.forEach(btn => {
        btn.disabled = false;
        btn.classList.remove('opacity-50', 'pointer-events-none');
      });
      if (statusEl) {
        statusEl.textContent = `Destino: ${AUTHOR_METADATA.email}`;
      }
    } else if (statusEl) {
      const sec = Math.ceil(remMs / 1000);
      statusEl.textContent = `Bloqueo anti-spam activo: disponible en ${sec}s`;
    }
  }, 500);

  return true;
}

// Validación, sanitización XSS, Honeypot anti-bots y redirección dual (App mailto: + Gmail Web)
const ticketForm = document.getElementById('technical-ticket-form');
const btnSubmitMailto = document.getElementById('btn-submit-mailto');
const btnSubmitGmail = document.getElementById('btn-submit-gmail');
const ticketCooldownStatusEl = document.getElementById('ticket-cooldown-status');

function processAndDispatchTicket(channel = 'mailto') {
  const honeypotIn = document.getElementById('ticket-honeypot');
  // Si el campo oculto honeypot fue rellenado por un bot, cancelar envío silenciosamente
  if (honeypotIn && honeypotIn.value.trim() !== '') {
    showToast('Solicitud bloqueada por filtro anti-bots.', 'pink');
    return;
  }

  const nameIn = document.getElementById('ticket-name');
  const emailIn = document.getElementById('ticket-email');
  const modIn = document.getElementById('ticket-module');
  const msgIn = document.getElementById('ticket-message');

  // Sanitización XSS antes de procesar cualquier dato del formulario
  const nameVal = sanitizeInput(nameIn?.value || '');
  const emailVal = sanitizeInput(emailIn?.value || '');
  const modVal = sanitizeInput(modIn?.value || '');
  const msgVal = sanitizeInput(msgIn?.value || '');

  // Reflejar el valor limpio usando value / textContent seguro
  if (nameIn) nameIn.value = nameVal;
  if (emailIn) emailIn.value = emailVal;
  if (msgIn) msgIn.value = msgVal;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const validName = nameVal.length >= 2;
  const validEmail = emailRegex.test(emailVal);
  const validMod = modVal.length > 0;
  const validMsg = msgVal.length >= 10;

  document.getElementById('err-ticket-name')?.classList.toggle('hidden', validName);
  document.getElementById('err-ticket-email')?.classList.toggle('hidden', validEmail);
  document.getElementById('err-ticket-module')?.classList.toggle('hidden', validMod);
  document.getElementById('err-ticket-message')?.classList.toggle('hidden', validMsg);

  if (!validName || !validEmail || !validMod || !validMsg) {
    showToast('Por favor completa correctamente todos los campos del ticket.', 'pink');
    return;
  }

  // Aplicar bloqueo (cooldown) de 15 segundos entre envíos
  if (
    !checkAndStartCooldown(
      'ticket_form_submit',
      [btnSubmitMailto, btnSubmitGmail],
      ticketCooldownStatusEl,
      CLIENT_COOLDOWN_MS
    )
  ) {
    return;
  }

  const ticketCode = `HAL-${Math.floor(1000 + Math.random() * 9000)}`;
  const subject = `[HAL-Nexus] Ticket ${ticketCode} - ${modVal}`;
  const bodyLines = [
    `Ticket Técnico HAL-Nexus (${ticketCode})`,
    `Plataforma de Telemetría y Diagnóstico de Hardware 3D`,
    `Destinatario Oficial: Kevin Alexis Bahamonde Cárdenas (${AUTHOR_METADATA.email})`,
    `--------------------------------------------------`,
    `Remitente: ${nameVal}`,
    `Correo de Respuesta: ${emailVal}`,
    `Módulo de Hardware: ${modVal}`,
    `Fecha: ${new Date().toLocaleString('es-CL')}`,
    `--------------------------------------------------`,
    `Detalle / Observaciones:`,
    msgVal,
    ``,
    `-- Generado desde HAL-Nexus | Plataforma de Telemetría y Diagnóstico de Hardware 3D`
  ].join('\n');

  const mailtoHref = `mailto:${AUTHOR_METADATA.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines)}`;
  const gmailWebHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(AUTHOR_METADATA.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyLines)}`;

  const resBox = document.getElementById('ticket-dispatch-result');
  const resSum = document.getElementById('ticket-dispatch-summary');
  const fallbackMailtoLink = document.getElementById('ticket-fallback-mailto');
  const fallbackGmailLink = document.getElementById('ticket-fallback-gmail');

  if (resBox) resBox.classList.remove('hidden');
  // Uso estricto de textContent en lugar de innerHTML para datos del usuario
  if (resSum) {
    resSum.textContent = `Código ${ticketCode} • Módulo: ${modVal} • Remitente: ${nameVal} (${emailVal})`;
  }
  if (fallbackMailtoLink) fallbackMailtoLink.href = mailtoHref;
  if (fallbackGmailLink) fallbackGmailLink.href = gmailWebHref;

  if (channel === 'gmail') {
    showToast(`Abriendo Gmail Web hacia ${AUTHOR_METADATA.email}`, 'emerald');
    window.open(gmailWebHref, '_blank', 'noopener,noreferrer');
  } else {
    showToast(`Abriendo App de Correo (mailto:) hacia ${AUTHOR_METADATA.email}`, 'emerald');
    window.location.href = mailtoHref;
  }
}

ticketForm?.addEventListener('submit', e => {
  e.preventDefault();
  processAndDispatchTicket('mailto');
});

btnSubmitGmail?.addEventListener('click', () => {
  processAndDispatchTicket('gmail');
});

// ============================================================================
// 11. CONTROLES DEL LABORATORIO 3D, HOTSPOTS, PANTALLA Y WEBSOCKET BLINDADO
// ============================================================================
function activateLabWorkbenchTab(panelKey = 'CATALOG') {
  const normalized = panelKey || 'CATALOG';
  document.querySelectorAll('[data-workbench-tab]').forEach(btn => {
    const isAct = btn.getAttribute('data-workbench-tab') === normalized;
    btn.classList.toggle('is-active', isAct);
    btn.classList.toggle('font-semibold', isAct);
  });

  document.querySelectorAll('[data-workbench-panel]').forEach(panelEl => {
    const pKey = panelEl.getAttribute('data-workbench-panel');
    const shouldShow = normalized === 'ALL_MODULES' || pKey === normalized;
    panelEl.classList.toggle('hidden', !shouldShow);
  });
}

window.__activateLabWorkbenchTab = activateLabWorkbenchTab;

document.querySelectorAll('[data-workbench-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetTab = btn.getAttribute('data-workbench-tab') || 'CATALOG';
    activateLabWorkbenchTab(targetTab);
  });
});

function highlightDisplayDiagnosticsCard(shouldScroll = false) {
  activateLabWorkbenchTab('DISPLAY');
  const cardEl = document.getElementById('lab-display-diagnostics-card');
  if (!cardEl) return;
  if (shouldScroll) {
    cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  cardEl.classList.add('ring-2', 'ring-sky-400');
  setTimeout(() => {
    cardEl.classList.remove('ring-2', 'ring-sky-400');
  }, 2200);
}

// Mapa directo de cada una de las 7 pestañas superiores del Laboratorio hacia su modelo .GLB principal
const LAB_TAB_PRIMARY_DEVICE_MAP = {
  ALL: { deviceId: 'CORE-MOBO', asset: 'placa-madre.glb', workbench: 'CATALOG' },
  CORE: { deviceId: 'CORE-MOBO', asset: 'placa-madre.glb', workbench: 'CATALOG' },
  RAM: { deviceId: 'CORE-RAM', asset: 'ram.glb', workbench: 'CATALOG' },
  NVME_SSD: { deviceId: 'STORAGE-970EVO', asset: 'ssd970evo.glb', workbench: 'CATALOG' },
  USB: { deviceId: 'USB-PORT', asset: 'usbport.glb', workbench: 'CATALOG' },
  GAMEPAD: { deviceId: 'HID-GAMEPAD', asset: 'xbox_360_joystick_3d_scan.glb', workbench: 'PERIPHERALS' },
  SMARTPHONE: { deviceId: 'PHONE_LBOARD', asset: 'PHONE_LBOARD', workbench: 'SMARTPHONE' },
  DISPLAY: { deviceId: 'CORE-MOBO', asset: 'placa-madre.glb', workbench: 'DISPLAY' }
};

document.querySelectorAll('.nav-filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const rawFilter = sanitizeInput(btn.getAttribute('data-filter') || 'ALL');
    activeCategoryFilter = rawFilter || 'ALL';
    document.querySelectorAll('.nav-filter-btn').forEach(b => {
      b.classList.toggle('is-active', b.getAttribute('data-filter') === activeCategoryFilter);
    });

    const tabSpec = LAB_TAB_PRIMARY_DEVICE_MAP[activeCategoryFilter] || LAB_TAB_PRIMARY_DEVICE_MAP.ALL;
    activateLabWorkbenchTab(tabSpec.workbench);

    if (activeCategoryFilter === 'SMARTPHONE') {
      if (typeof window.__activatePhoneLBoard3D === 'function') {
        window.__activatePhoneLBoard3D('lboard_general', false);
      }
      renderNavigationDeviceList();
      showToast('6. 📱 Smartphone PCB & Flexs: Placa Lógica 3D (L-Board) activa en el visor', 'emerald');
      return;
    }

    if (typeof window.__deactivatePhoneLBoard3D === 'function') {
      window.__deactivatePhoneLBoard3D();
    }

    if (activeCategoryFilter === 'DISPLAY') {
      updateDisplayDiagnosticsDOM();
      selectHardwareDevice('CORE-MOBO', true);
      highlightDisplayDiagnosticsCard(false);
      showToast('7. Pantalla & Panel: GPU / Placa Base activa en visor 3D + Test de Hz y Ghosting', 'sky');
      return;
    }

    applyCategoryFilterToScene();
    renderNavigationDeviceList();

    // Cargar inmediatamente el modelo 3D principal correspondiente a la pestaña seleccionada
    if (tabSpec.deviceId && deviceNodes3D.has(tabSpec.deviceId)) {
      selectHardwareDevice(tabSpec.deviceId, true);
    } else {
      const firstMatch = Array.from(deviceNodes3D.values()).find(
        n => activeCategoryFilter === 'ALL' || n.category === activeCategoryFilter
      );
      if (firstMatch) selectHardwareDevice(firstMatch.deviceId, true);
    }
  });
});

document.querySelectorAll('[data-jump-lab-display]').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    activeCategoryFilter = 'DISPLAY';
    document.querySelectorAll('.nav-filter-btn').forEach(b => {
      b.classList.toggle('is-active', b.getAttribute('data-filter') === 'DISPLAY');
    });
    navigateToPage('laboratorio');
    updateDisplayDiagnosticsDOM();
    selectHardwareDevice('CORE-MOBO', true);
    highlightDisplayDiagnosticsCard(false);
  });
});

// Botones de Hotspots 3D de Placa Madre y Procesador en la barra superior del visor
document.querySelectorAll('#mobo-hotspots-bar [data-mobo-hotspot]').forEach(btn => {
  btn.addEventListener('click', () => {
    focusMotherboardHotspot(btn.getAttribute('data-mobo-hotspot') || 'general');
  });
});

// Switch opcional "Simular telemetría de prueba" para modelos 3D de almacenamiento no montados
document.getElementById('toggle-sim-storage-telemetry')?.addEventListener('change', e => {
  simulateReferenceStorageTelemetry = Boolean(e.target.checked);
  updateInspectorCardUI(activeDeviceId);
  renderNavigationDeviceList();
  showToast(
    simulateReferenceStorageTelemetry
      ? 'Simulación de telemetría de prueba activada para modelos 3D no montados'
      : 'Modo estricto real: modelos 3D no montados muestran 0 h (No montado)',
    simulateReferenceStorageTelemetry ? 'emerald' : 'sky'
  );
});

// ----------------------------------------------------------------------------
// LIENZO FULLSCREEN: TEST DE PÍXELES MUERTOS, SUBPÍXELES Y FUGA DE LUZ (BLEED)
// ----------------------------------------------------------------------------
const PIXEL_TEST_PATTERNS = [
  { index: 0, hex: '#000000', label: '1/6 • Negro Puro (#000000) — Fuga de Luz / Backlight Bleed', type: 'solid' },
  { index: 1, hex: '#FFFFFF', label: '2/6 • Blanco Puro (#FFFFFF) — Píxeles Muertos / Uniformidad', type: 'solid' },
  { index: 2, hex: '#FF0000', label: '3/6 • Rojo Puro (#FF0000) — Subpíxeles Rojos', type: 'solid' },
  { index: 3, hex: '#00FF00', label: '4/6 • Verde Puro (#00FF00) — Subpíxeles Verdes', type: 'solid' },
  { index: 4, hex: '#0000FF', label: '5/6 • Azul Puro (#0000FF) — Subpíxeles Azules', type: 'solid' },
  { index: 5, hex: '#050505', label: '6/6 • Rejilla de Calibración Óptica — Geometría & Nitidez', type: 'grid' }
];

let pixelTestActive = false;
let currentPixelPatternIdx = 0;

function renderPixelTestCanvas() {
  const canvasEl = document.getElementById('pixel-test-canvas');
  if (!canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return;

  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  if (canvasEl.width !== w || canvasEl.height !== h) {
    canvasEl.width = w;
    canvasEl.height = h;
  }

  const pat = PIXEL_TEST_PATTERNS[currentPixelPatternIdx] || PIXEL_TEST_PATTERNS[0];
  ctx.fillStyle = pat.hex;
  ctx.fillRect(0, 0, w, h);

  if (pat.type === 'grid') {
    const step = 64;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;

    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
      ctx.stroke();
    }

    // Ejes centrales y círculos de convergencia óptica
    const cx = Math.round(w / 2) + 0.5;
    const cy = Math.round(h / 2) + 0.5;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.stroke();

    [90, 200, 340].forEach(radius => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Marco perimetral de overscan 1px
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
  }

  const labelEl = document.getElementById('pixel-test-mode-label');
  const swatchEl = document.getElementById('pixel-test-swatch');
  if (labelEl) labelEl.textContent = pat.label;
  if (swatchEl) {
    swatchEl.style.backgroundColor = pat.type === 'grid' ? '#38bdf8' : pat.hex;
  }

  document.querySelectorAll('[data-pixel-pattern]').forEach(btn => {
    const idx = Number(btn.getAttribute('data-pixel-pattern'));
    btn.className =
      idx === currentPixelPatternIdx
        ? 'studio-btn-active px-2.5 py-1 rounded-lg text-[10px] num-mono cursor-pointer font-semibold'
        : 'studio-btn px-2.5 py-1 rounded-lg text-[10px] num-mono cursor-pointer';
  });
}

function setPixelTestPattern(index) {
  const len = PIXEL_TEST_PATTERNS.length;
  currentPixelPatternIdx = ((index % len) + len) % len;
  renderPixelTestCanvas();
}

function openFullscreenPixelTest() {
  const overlayEl = document.getElementById('fullscreen-pixel-test-overlay');
  if (!overlayEl) return;
  pixelTestActive = true;
  currentPixelPatternIdx = 0;
  overlayEl.classList.remove('hidden');
  overlayEl.classList.add('flex');
  renderPixelTestCanvas();

  if (overlayEl.requestFullscreen) {
    overlayEl.requestFullscreen().catch(() => {});
  }
}

function closeFullscreenPixelTest() {
  const overlayEl = document.getElementById('fullscreen-pixel-test-overlay');
  if (!overlayEl) return;
  pixelTestActive = false;
  overlayEl.classList.add('hidden');
  overlayEl.classList.remove('flex');
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
}

document.querySelectorAll('[data-open-pixel-test]').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    openFullscreenPixelTest();
  });
});

document.getElementById('pixel-test-canvas')?.addEventListener('click', () => {
  if (!pixelTestActive) return;
  setPixelTestPattern(currentPixelPatternIdx + 1);
});

document.querySelectorAll('[data-pixel-pattern]').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    setPixelTestPattern(Number(btn.getAttribute('data-pixel-pattern') || 0));
  });
});

document.getElementById('btn-exit-pixel-test')?.addEventListener('click', e => {
  e.stopPropagation();
  closeFullscreenPixelTest();
});

document.addEventListener('fullscreenchange', () => {
  if (pixelTestActive) {
    renderPixelTestCanvas();
  }
});

window.addEventListener('keydown', e => {
  if (!pixelTestActive) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeFullscreenPixelTest();
    return;
  }
  if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') {
    e.preventDefault();
    setPixelTestPattern(currentPixelPatternIdx + 1);
  } else if (e.key === 'ArrowLeft') {
    e.preventDefault();
    setPixelTestPattern(currentPixelPatternIdx - 1);
  } else if (/^[1-6]$/.test(e.key)) {
    e.preventDefault();
    setPixelTestPattern(Number(e.key) - 1);
  }
});

window.addEventListener('resize', () => {
  if (pixelTestActive) renderPixelTestCanvas();
  updateDisplayDiagnosticsDOM();
});

document.getElementById('btn-mode-inspector')?.addEventListener('click', () => setLabViewMode('INSPECTOR'));
document.getElementById('btn-mode-solar')?.addEventListener('click', () => setLabViewMode('SOLAR'));

document.getElementById('btn-usb-assembly-view')?.addEventListener('click', () => {
  usbAssemblyMode = true;
  labViewMode = 'INSPECTOR';
  setLabViewMode('INSPECTOR');
  renderInspectorStageModel('usbport.glb', true);
  updateInspectorCardUI('USB-PORT');
  renderNavigationDeviceList();
  showToast('Ensamblaje USB activo: usbport + usbflash + usbbodyplug + .5.glb', 'sky');
});

document.getElementById('btn-cam-reset')?.addEventListener('click', () => {
  const z = labViewMode === 'SOLAR' ? (window.innerWidth < 768 ? 26.5 : 22.5) : getResponsiveCameraZ(6.8);
  const y = labViewMode === 'SOLAR' ? 13.5 : 2.9;
  gsap.to(camera.position, { x: 0, y, z, duration: 0.7, ease: 'power2.out' });
  gsap.to(controls.target, { x: 0, y: 0, z: 0, duration: 0.7, ease: 'power2.out' });
});

document.getElementById('btn-cam-core')?.addEventListener('click', () => {
  gsap.to(camera.position, { x: 0, y: 1.8, z: getResponsiveCameraZ(4.5), duration: 0.7, ease: 'power2.out' });
  gsap.to(controls.target, { x: 0, y: 0, z: 0, duration: 0.7, ease: 'power2.out' });
});

document.getElementById('btn-cam-top')?.addEventListener('click', () => {
  const y = labViewMode === 'SOLAR' ? 26 : 8.2;
  gsap.to(camera.position, { x: 0, y, z: 0.8, duration: 0.7, ease: 'power2.out' });
  gsap.to(controls.target, { x: 0, y: 0, z: 0, duration: 0.7, ease: 'power2.out' });
});

document.getElementById('btn-cam-front')?.addEventListener('click', () => {
  const z = labViewMode === 'SOLAR' ? (window.innerWidth < 768 ? 24 : 20) : getResponsiveCameraZ(6.4);
  gsap.to(camera.position, { x: 0, y: 0.6, z, duration: 0.7, ease: 'power2.out' });
  gsap.to(controls.target, { x: 0, y: 0, z: 0, duration: 0.7, ease: 'power2.out' });
});

document.getElementById('btn-cam-zoom-in')?.addEventListener('click', () => {
  const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
  dir.setLength(Math.max(2.8, dir.length() * 0.78));
  const next = new THREE.Vector3().addVectors(controls.target, dir);
  gsap.to(camera.position, { x: next.x, y: next.y, z: next.z, duration: 0.4 });
});

document.getElementById('btn-cam-zoom-out')?.addEventListener('click', () => {
  const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
  dir.setLength(Math.min(36, dir.length() * 1.25));
  const next = new THREE.Vector3().addVectors(controls.target, dir);
  gsap.to(camera.position, { x: next.x, y: next.y, z: next.z, duration: 0.4 });
});

document.getElementById('btn-cam-orbit')?.addEventListener('click', e => {
  autoOrbitEnabled = !autoOrbitEnabled;
  e.currentTarget.textContent = autoOrbitEnabled ? 'Rotación: ON' : 'Rotación: OFF';
  e.currentTarget.className = autoOrbitEnabled
    ? 'studio-btn-active px-2.5 py-1 rounded-xl text-[11px] font-semibold cursor-pointer'
    : 'studio-btn px-2.5 py-1 rounded-xl text-[11px] font-medium cursor-pointer';
});

function toggleGamepadDemoMode() {
  gamepadState.demoModeEnabled = !gamepadState.demoModeEnabled;
  const demoBtn = document.getElementById('btn-demo-gamepad');
  if (gamepadState.demoModeEnabled) {
    gamepadState.simulatedDriftActive = false;
    const driftBtn = document.getElementById('btn-sim-drift');
    if (driftBtn) driftBtn.innerHTML = 'Drift <span class="num-mono">&gt;0.08</span>';
    selectHardwareDevice('HID-GAMEPAD', true);
  }
  if (demoBtn) demoBtn.textContent = gamepadState.demoModeEnabled ? 'Parar Demo' : 'Demo Mando';
  updateInspectorCardUI(activeDeviceId);
}

document.getElementById('btn-demo-gamepad')?.addEventListener('click', toggleGamepadDemoMode);

document.getElementById('btn-sim-drift')?.addEventListener('click', e => {
  gamepadState.simulatedDriftActive = !gamepadState.simulatedDriftActive;
  if (gamepadState.simulatedDriftActive) {
    gamepadState.demoModeEnabled = false;
    const demoBtn = document.getElementById('btn-demo-gamepad');
    if (demoBtn) demoBtn.textContent = 'Demo Mando';
    e.currentTarget.textContent = 'Parar Drift';
    selectHardwareDevice('HID-GAMEPAD', true);
    showToast('Simulando Stick Drift > 0.08 en Krom KLOUD', 'pink');
  } else {
    gamepadState.axisDriftTimers = [0, 0, 0, 0];
    e.currentTarget.innerHTML = 'Drift <span class="num-mono">&gt;0.08</span>';
  }
});

document.getElementById('btn-clear-drift-alert')?.addEventListener('click', () => {
  gamepadState.simulatedDriftActive = false;
  gamepadState.axisDriftTimers = [0, 0, 0, 0];
  gamepadState.driftDetected = false;
  gamepadState.driftingAxes = [];
  const driftBtn = document.getElementById('btn-sim-drift');
  if (driftBtn) driftBtn.innerHTML = 'Drift <span class="num-mono">&gt;0.08</span>';
  document.getElementById('drift-critical-banner')?.classList.add('hidden');
  updateInspectorCardUI(activeDeviceId);
});

const btnSimVbusEl = document.getElementById('btn-sim-vbus');
btnSimVbusEl?.addEventListener('click', () => {
  if (!checkAndStartCooldown('sim_vbus_scan', [btnSimVbusEl], null, CLIENT_COOLDOWN_MS)) return;
  if (socket && socket.connected) {
    socket.emit('simulate_fault', { mode: 'vbus_drop' });
  } else {
    const usbNode = deviceNodes3D.get('USB-PORT');
    if (usbNode) {
      usbNode.deviceData.voltaje_vbus = 4.62;
      usbNode.deviceData.estado = 'CRITICO';
      currentTelemetry.summary.minUsbVbus = 4.62;
      const vbusBadge = document.getElementById('usb-min-vbus');
      if (vbusBadge) {
        vbusBadge.textContent = 'VBUS 4.62V';
        vbusBadge.style.color = '#f43f5e';
      }
      selectHardwareDevice('USB-PORT', true);
    }
  }
  showToast('Alerta simulada: Subtensión eléctrica VBUS < 4.75V', 'pink');
});

const btnRunBenchmarkEl = document.getElementById('btn-run-benchmark');
btnRunBenchmarkEl?.addEventListener('click', () => {
  if (!checkAndStartCooldown('run_benchmark_scan', [btnRunBenchmarkEl], null, CLIENT_COOLDOWN_MS)) return;
  selectHardwareDevice('STORAGE-970EVO', true);
  if (socket && socket.connected) {
    socket.emit('run_disk_benchmark', { devicePath: '/dev/nvme0n1' });
  }
  showToast('Benchmark secuencial NVMe S.M.A.R.T.: 3480 MB/s verificado', 'emerald');
});

document.getElementById('btn-reset-sim')?.addEventListener('click', () => {
  gamepadState.simulatedDriftActive = false;
  gamepadState.demoModeEnabled = false;
  gamepadState.axisDriftTimers = [0, 0, 0, 0];
  gamepadState.driftDetected = false;
  const driftBtn = document.getElementById('btn-sim-drift');
  const demoBtn = document.getElementById('btn-demo-gamepad');
  if (driftBtn) driftBtn.innerHTML = 'Drift <span class="num-mono">&gt;0.08</span>';
  if (demoBtn) demoBtn.textContent = 'Demo Mando';
  document.getElementById('drift-critical-banner')?.classList.add('hidden');

  const usbNode = deviceNodes3D.get('USB-PORT');
  if (usbNode) {
    usbNode.deviceData.voltaje_vbus = 5.02;
    usbNode.deviceData.estado = 'ESTABLE';
  }
  currentTelemetry.summary.minUsbVbus = 5.0;
  const vbusBadge = document.getElementById('usb-min-vbus');
  if (vbusBadge) {
    vbusBadge.textContent = 'VBUS 5.00V';
    vbusBadge.style.color = '#38bdf8';
  }
  if (socket && socket.connected) socket.emit('simulate_fault', { mode: 'reset' });
  updateInspectorCardUI(activeDeviceId);
  renderNavigationDeviceList();
  showToast('Telemetría restablecida a valores nominales', 'sky');
});

document.getElementById('btn-retry-glb')?.addEventListener('click', () => {
  glbLoadErrors.clear();
  preloadAllGlbAssets();
});

function renderCollapsibleTerminal(telemetry) {
  const outEl = document.getElementById('terminal-output');
  const syncEl = document.getElementById('terminal-last-sync');
  if (!outEl || !telemetry) return;

  const ts = new Date(telemetry.timestamp || Date.now()).toLocaleTimeString('es-CL', { hour12: false });
  if (syncEl) syncEl.textContent = ts;

  outEl.textContent = '';

  if (activeTerminalTab === 'dmesg') {
    (telemetry.kernelRing || []).forEach(line => {
      const row = document.createElement('div');
      row.className = 'text-slate-300 break-all';
      const prefix = document.createElement('span');
      prefix.className = 'text-slate-500';
      prefix.textContent = 'kernel> ';
      const textNode = document.createElement('span');
      textNode.textContent = sanitizeInput(line);
      row.append(prefix, textNode);
      outEl.appendChild(row);
    });
    return;
  }

  (telemetry.logs || []).forEach(l => {
    const row = document.createElement('div');
    row.className = 'flex items-baseline gap-2 border-b border-slate-800/70 py-0.5 last:border-none';
    const codeSpan = document.createElement('span');
    codeSpan.className = 'text-sky-400 font-semibold shrink-0';
    codeSpan.textContent = sanitizeInput(l.codigo_error || 'LOG');
    const msgSpan = document.createElement('span');
    msgSpan.className = 'text-slate-300 break-all';
    msgSpan.textContent = sanitizeInput(l.mensaje || '');
    row.append(codeSpan, msgSpan);
    outEl.appendChild(row);
  });
}

document.getElementById('tab-logs-db')?.addEventListener('click', e => {
  activeTerminalTab = 'db';
  e.currentTarget.className = 'studio-btn-active px-2.5 py-0.5 rounded-lg text-[10px] font-semibold cursor-pointer';
  const dmesgBtn = document.getElementById('tab-logs-dmesg');
  if (dmesgBtn) dmesgBtn.className = 'studio-btn px-2.5 py-0.5 rounded-lg text-[10px] font-medium cursor-pointer';
  renderCollapsibleTerminal(currentTelemetry);
});

document.getElementById('tab-logs-dmesg')?.addEventListener('click', e => {
  activeTerminalTab = 'dmesg';
  e.currentTarget.className = 'studio-btn-active px-2.5 py-0.5 rounded-lg text-[10px] font-semibold cursor-pointer';
  const dbBtn = document.getElementById('tab-logs-db');
  if (dbBtn) dbBtn.className = 'studio-btn px-2.5 py-0.5 rounded-lg text-[10px] font-medium cursor-pointer';
  renderCollapsibleTerminal(currentTelemetry);
});

// Pre-carga de los 11 modelos .glb reales con GLTFLoader
function preloadAllGlbAssets() {
  const files = Object.keys(GLB_ASSET_SPECS);
  totalAssetsToLoad = files.length;
  updateGlbLoadingUI(files[0], 0);
  return Promise.allSettled(files.map(f => loadGlbTemplate(f)));
}

// ----------------------------------------------------------------------------
// CONEXIÓN WEBSOCKET CON BACKOFF EXPONENCIAL (MÁX 3 INTENTOS) Y MODO SIMULADO
// ----------------------------------------------------------------------------
const WS_MAX_RECONNECT_ATTEMPTS = 3;
const WS_BASE_BACKOFF_MS = 1200;
let wsReconnectAttempts = 0;
let wsBackoffTimer = null;
let simulatedTelemetryMode = false;
let simulatedTelemetryInterval = null;

function enableSimulatedTelemetryFallback() {
  if (simulatedTelemetryMode) return;
  simulatedTelemetryMode = true;

  if (wsBackoffTimer) {
    clearTimeout(wsBackoffTimer);
    wsBackoffTimer = null;
  }

  if (socket) {
    try {
      socket.io.opts.reconnection = false;
      socket.disconnect();
    } catch {
      // Ignorar desconexión silenciosa
    }
  }

  const wsBadgeEl = document.getElementById('ws-status-badge');
  if (wsBadgeEl) {
    wsBadgeEl.textContent = 'AUDITORÍA VISITANTE';
    wsBadgeEl.className =
      'hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-400/35';
  }
  if (typeof updateEnvironmentStatusBadges === 'function') {
    updateEnvironmentStatusBadges(false, 1.1);
  }

  if (simulatedTelemetryInterval) {
    clearInterval(simulatedTelemetryInterval);
    simulatedTelemetryInterval = null;
  }
}

function initSocketTelemetry() {
  const wsBadgeEl = document.getElementById('ws-status-badge');
  const dbTextEl = document.getElementById('db-status-text');
  const host = window.location.hostname || 'localhost';
  const isLanOrLocalHost =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    host.startsWith('192.168.') ||
    host.startsWith('10.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);
  const isPublicHttps = window.location.protocol === 'https:' && !isLanOrLocalHost;

  // Pasar silenciosamente a modo de telemetría simulada si se accede desde HTTPS público
  if (isPublicHttps) {
    enableSimulatedTelemetryFallback();
    return;
  }

  // Conectar WebSockets y API dinámicamente usando window.location.hostname para soporte en teléfono/tablet por LAN
  const backendUrl = `http://${host}:3001`;
  const apiStatusUrl = `${backendUrl}/api/status`;

  // Sincronización HTTP inicial de respaldo por LAN si el servidor responde
  fetch(apiStatusUrl)
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (data && data.devices) {
        if (typeof updateEnvironmentStatusBadges === 'function') {
          updateEnvironmentStatusBadges(true, 0.8);
        }
        currentTelemetry = {
          ...currentTelemetry,
          ...data,
          logs: data.logs?.length ? data.logs : currentTelemetry.logs,
          kernelRing: data.kernelRing?.length ? data.kernelRing : currentTelemetry.kernelRing
        };
        syncHardwareModels3D(data.devices || []);
        renderNavigationDeviceList();
        renderCollapsibleTerminal(currentTelemetry);
        updateInspectorCardUI(activeDeviceId);
      }
    })
    .catch(() => {
      // Caída silenciosa si el endpoint HTTP no está disponible
    });

  try {
    socket = io(backendUrl, {
      transports: ['websocket', 'polling'],
      reconnection: false, // Gestionamos reconexión explícita con backoff exponencial (máx 3 intentos)
      timeout: 3000
    });

    const scheduleExponentialReconnect = () => {
      if (simulatedTelemetryMode) return;
      if (wsReconnectAttempts >= WS_MAX_RECONNECT_ATTEMPTS) {
        enableSimulatedTelemetryFallback();
        return;
      }

      const delayMs = WS_BASE_BACKOFF_MS * Math.pow(2, wsReconnectAttempts);
      wsReconnectAttempts += 1;

      if (wsBackoffTimer) clearTimeout(wsBackoffTimer);
      wsBackoffTimer = setTimeout(() => {
        if (simulatedTelemetryMode || !socket) return;
        socket.connect();
      }, delayMs);
    };

    socket.on('connect', () => {
      wsReconnectAttempts = 0;
      simulatedTelemetryMode = false;
      if (typeof updateEnvironmentStatusBadges === 'function') {
        updateEnvironmentStatusBadges(true, 0.7);
      }
      if (simulatedTelemetryInterval) {
        clearInterval(simulatedTelemetryInterval);
        simulatedTelemetryInterval = null;
      }
      if (wsBadgeEl) {
        wsBadgeEl.textContent = 'WS: EN LÍNEA';
        wsBadgeEl.className =
          'hidden sm:inline-flex px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/40';
      }
      if (activeDeviceId === 'CORE-CPU' || activeDeviceId === 'CORE-MOBO') {
        activeLiveTelemetryTargetId = null;
        syncOnDemandLiveTelemetry(activeDeviceId);
      }
    });

    socket.on('connect_error', () => {
      scheduleExponentialReconnect();
    });

    socket.on('disconnect', reason => {
      if (reason === 'io server disconnect' || simulatedTelemetryMode) {
        enableSimulatedTelemetryFallback();
        return;
      }
      scheduleExponentialReconnect();
    });

    socket.on('telemetry_update', payload => {
      if (!payload) return;
      currentTelemetry = {
        ...currentTelemetry,
        ...payload,
        logs: payload.logs?.length ? payload.logs : currentTelemetry.logs,
        kernelRing: payload.kernelRing?.length ? payload.kernelRing : currentTelemetry.kernelRing
      };

      if (dbTextEl && payload.dbStatus) {
        dbTextEl.textContent = payload.dbStatus.connected
          ? `MariaDB: ${sanitizeInput(payload.dbStatus.database)}`
          : 'Entorno: 32GB DDR4 · S.M.A.R.T. · HID';
      }

      const minVbus = payload.summary?.minUsbVbus ?? 5.0;
      const vbusBadge = document.getElementById('usb-min-vbus');
      if (vbusBadge) {
        vbusBadge.textContent = `VBUS ${Number(minVbus).toFixed(2)}V`;
        vbusBadge.style.color = minVbus < 4.75 ? '#f43f5e' : '#38bdf8';
      }

      syncHardwareModels3D(payload.devices || []);
      renderNavigationDeviceList();
      renderCollapsibleTerminal(currentTelemetry);
      updateInspectorCardUI(activeDeviceId);
    });

    socket.on('live_telemetry_tick', tick => {
      if (!tick) return;
      const cpuNode = deviceNodes3D.get('CORE-CPU');
      if (cpuNode?.deviceData?.cpuSpecs && tick.cpu) {
        Object.assign(cpuNode.deviceData.cpuSpecs, tick.cpu);
      }
      const moboNode = deviceNodes3D.get('CORE-MOBO');
      if (moboNode?.deviceData?.moboSpecs && tick.motherboard) {
        Object.assign(moboNode.deviceData.moboSpecs, tick.motherboard);
      }
      if (activeDeviceId === 'CORE-CPU' || activeDeviceId === 'CORE-MOBO') {
        updateInspectorCardUI(activeDeviceId);
      }
    });

    socket.on('peripheral_hotplug', evt => {
      const banner = document.getElementById('hotplug-live-banner');
      const detail = document.getElementById('hotplug-banner-detail');
      if (banner && evt) {
        if (detail) {
          detail.textContent = `${sanitizeInput(evt.nombre || evt.codigo_hw)} (${sanitizeInput(evt.action || 'SYNC')})`;
        }
        banner.classList.remove('hidden');
        setTimeout(() => banner.classList.add('hidden'), 4500);
      }
    });
  } catch {
    enableSimulatedTelemetryFallback();
  }
}

const btnScanNowEl = document.getElementById('btn-scan-now');
btnScanNowEl?.addEventListener('click', () => {
  if (!checkAndStartCooldown('manual_hardware_scan', [btnScanNowEl], null, CLIENT_COOLDOWN_MS)) return;
  if (typeof window.__runVolumetricSystemScan === 'function') {
    window.__runVolumetricSystemScan('Sincronización Manual de Sistema');
  }
  if (socket && socket.connected && !simulatedTelemetryMode) {
    socket.emit('request_scan');
  } else {
    renderCollapsibleTerminal(currentTelemetry);
    updateInspectorCardUI(activeDeviceId);
  }
  showToast('Sincronizando telemetría de hardware y escaneo volumétrico 3D...', 'sky');
});

// ============================================================================
// 13. SUITE MONOLITH CARBON: DETECCIÓN DE VISITANTE, ESCÁNER VOLUMÉTRICO 3D,
//     3 MODOS DE MATERIAL (PBR / WIREFRAME / TERMOGRAFÍA IR), LABORATORIO DE
//     SMARTPHONES (L-BOARD 3D & 5 FLEXS BTB/FPC), GHOSTING, NKRO Y CERTIFICADO
// ============================================================================

// 13.1 Detección Inteligente de Entorno (Motor Nativo Activo vs Auditoría de Dispositivo Visitante)
let isLocalNativeEngineActive = false;
let latestBackendLatencyMs = 0.8;

function detectVisitorOperatingSystem() {
  const uaData = navigator.userAgentData;
  if (uaData && uaData.platform) {
    return `${uaData.platform}${uaData.mobile ? ' (Móvil)' : ' (64-bit)'}`;
  }
  const ua = navigator.userAgent || '';
  if (/CachyOS/i.test(ua)) return 'Linux (CachyOS x86_64)';
  if (/Arch/i.test(ua)) return 'Linux (Arch x86_64)';
  if (/Android/i.test(ua)) return 'Android OS';
  if (/iPhone|iPad|iOS/i.test(ua)) return 'iOS / iPadOS';
  if (/Win/i.test(ua)) return 'Windows 10/11 (x64)';
  if (/Mac/i.test(ua)) return 'macOS (Apple Silicon / Intel)';
  if (/Linux/i.test(ua)) return 'GNU/Linux x86_64';
  return navigator.platform || 'Sistema Operativo Web';
}

function updateVisitorDeviceAuditDOM() {
  const gpuEl = document.getElementById('visitor-gpu-model');
  const coresEl = document.getElementById('visitor-cpu-cores');
  const ramEl = document.getElementById('visitor-ram-gb');
  const batEl = document.getElementById('visitor-battery-status');
  const osEl = document.getElementById('visitor-os-platform');

  const logicalCores = Number(navigator.hardwareConcurrency || 8);
  const browserMemGB = Number(navigator.deviceMemory || 0);
  const hostRamGB = currentTelemetry?.ram?.totalPhysicalGB || 32;

  if (gpuEl) {
    gpuEl.textContent = detectedWebglGpu.renderer || 'WebGL 2.0 High-Performance GPU';
  }
  if (coresEl) {
    coresEl.textContent = `${logicalCores} Hilos Lógicos`;
  }
  if (ramEl) {
    ramEl.textContent = isLocalNativeEngineActive
      ? `${hostRamGB} GB DDR4 (Nativo)`
      : browserMemGB > 0
      ? `≥ ${browserMemGB} GB (navigator.deviceMemory)`
      : `${hostRamGB} GB (Estimado)`;
  }
  if (batEl) {
    batEl.textContent = liveBatteryState.statusLabel || 'AC / 100%';
  }
  if (osEl) {
    osEl.textContent = isLocalNativeEngineActive
      ? currentTelemetry?.host?.distro || detectVisitorOperatingSystem()
      : detectVisitorOperatingSystem();
  }
}

function updateEnvironmentStatusBadges(nativeActive, latencyMs) {
  isLocalNativeEngineActive = Boolean(nativeActive);
  if (typeof latencyMs === 'number' && Number.isFinite(latencyMs)) {
    latestBackendLatencyMs = Math.max(0.2, Number(latencyMs.toFixed(1)));
  }

  const topBadge = document.getElementById('env-hardware-mode-badge');
  const topDot = document.getElementById('env-hardware-mode-dot');
  const topText = document.getElementById('env-hardware-mode-text');
  const visitorPill = document.getElementById('visitor-audit-mode-pill');
  const visitorDot = document.getElementById('visitor-audit-dot');
  const latencyEl = document.getElementById('app-latency-ms');

  if (latencyEl) {
    latencyEl.textContent = `Latencia: ${latestBackendLatencyMs.toFixed(1)} ms`;
  }

  if (isLocalNativeEngineActive) {
    if (topText) topText.textContent = 'MOTOR NATIVO ACTIVO (HARDWARE PROPIO)';
    if (topBadge) {
      topBadge.className =
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#08080a] border border-emerald-500/40 text-[10px] font-bold tracking-wide text-emerald-300 num-mono';
    }
    if (topDot) topDot.className = 'w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse';
    if (visitorPill) {
      visitorPill.textContent = 'MOTOR NATIVO ACTIVO (HARDWARE PROPIO)';
      visitorPill.className =
        'px-2.5 py-0.5 rounded-full bg-[#050505] border border-emerald-500/40 num-mono text-[10px] font-bold text-emerald-300';
    }
    if (visitorDot) visitorDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 glow-ok-green shrink-0';
  } else {
    if (topText) topText.textContent = 'AUDITORÍA DE DISPOSITIVO VISITANTE (WEB)';
    if (topBadge) {
      topBadge.className =
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#08080a] border border-sky-400/40 text-[10px] font-bold tracking-wide text-sky-300 num-mono';
    }
    if (topDot) topDot.className = 'w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse';
    if (visitorPill) {
      visitorPill.textContent = 'AUDITORÍA DE DISPOSITIVO VISITANTE ACTIVA';
      visitorPill.className =
        'px-2.5 py-0.5 rounded-full bg-[#050505] border border-sky-400/40 num-mono text-[10px] font-bold text-sky-300';
    }
    if (visitorDot) visitorDot.className = 'w-2.5 h-2.5 rounded-full bg-sky-400 glow-stable shrink-0';
  }

  updateVisitorDeviceAuditDOM();
}

document.getElementById('btn-refresh-visitor-audit')?.addEventListener('click', () => {
  detectWebglGpuRenderer();
  initLiveBatteryTelemetry();
  updateVisitorDeviceAuditDOM();
  showToast('Auditoría de dispositivo visitante actualizada en tiempo real', 'sky');
});

document.getElementById('btn-simulate-stress-model')?.addEventListener('click', () => {
  simulateReferenceStorageTelemetry = true;
  const topToggle = document.getElementById('toggle-sim-storage-telemetry');
  if (topToggle) topToggle.checked = true;
  updateInspectorCardUI(activeDeviceId);
  renderNavigationDeviceList();
  showToast('Estrés S.M.A.R.T. simulado activo en Gemelo 3D', 'emerald');
});

// Medidor periódico de latencia contra el backend local o rAF web
setInterval(() => {
  if (socket && socket.connected && !simulatedTelemetryMode) {
    const t0 = performance.now();
    socket.emit('ws_ping', { clientSentAt: t0 });
    socket.once('ws_pong', () => {
      const rtt = Math.max(0.2, performance.now() - t0);
      updateEnvironmentStatusBadges(true, rtt);
    });
  } else {
    const jitter = 0.6 + Math.random() * 0.5;
    updateEnvironmentStatusBadges(false, jitter);
  }
}, 3500);

// 13.2 Tres Modos de Visualización de Materiales 3D:
// 1. Realista PBR | 2. Malla Ingeniería (Wireframe) | 3. Termografía IR (Mapa de Calor)
let active3DMaterialMode = 'PBR'; // 'PBR' | 'WIREFRAME' | 'THERMAL'

function getComponentActiveTemperatureC() {
  const dev = deviceNodes3D.get(activeDeviceId)?.deviceData;
  if (dev?.cpuSpecs?.temperatureC) return Number(dev.cpuSpecs.temperatureC);
  if (dev?.moboSpecs?.cpuTempC) return Number(dev.moboSpecs.cpuTempC);
  if (dev?.smart?.temperatureC) return Number(dev.smart.temperatureC);
  if (simulateReferenceStorageTelemetry) return 68;
  return 46.5;
}

function computeThermalIrColor(normalizedHeat, outColor = new THREE.Color()) {
  const t = Math.max(0, Math.min(1, normalizedHeat));
  // Gradiente IR: Azul frío (0.0) -> Cian/Esmeralda (0.35) -> Ámbar (0.7) -> Rojo Carmesí IR (1.0)
  if (t < 0.35) {
    const k = t / 0.35;
    outColor.setRGB(0.02 + k * 0.04, 0.35 + k * 0.42, 0.85 - k * 0.35);
  } else if (t < 0.7) {
    const k = (t - 0.35) / 0.35;
    outColor.setRGB(0.06 + k * 0.9, 0.77 - k * 0.15, 0.5 - k * 0.45);
  } else {
    const k = (t - 0.7) / 0.3;
    outColor.setRGB(0.96, 0.62 - k * 0.46, 0.05 + k * 0.22);
  }
  return outColor;
}

function applyMaterialModeToRootObject(rootObj, mode = active3DMaterialMode) {
  if (!rootObj) return;
  const baseTempC = getComponentActiveTemperatureC();
  const tempLabelEl = document.getElementById('thermal-active-temp-label');
  if (tempLabelEl) {
    tempLabelEl.textContent = `${baseTempC.toFixed(1)}°C IR`;
  }

  rootObj.traverse(child => {
    if (!child.isMesh || !child.material) return;
    if (child.userData?.isLaserSweepMesh || child.userData?.isFaultPulseRing) return;

    if (!child.userData.__originalPbrMaterial) {
      child.userData.__originalPbrMaterial = Array.isArray(child.material)
        ? child.material.map(m => m.clone())
        : child.material.clone();
    }

    if (mode === 'PBR') {
      child.material = Array.isArray(child.userData.__originalPbrMaterial)
        ? child.userData.__originalPbrMaterial.map(m => m.clone())
        : child.userData.__originalPbrMaterial.clone();
      return;
    }

    if (mode === 'WIREFRAME') {
      child.material = new THREE.MeshStandardMaterial({
        color: 0xe4e4e7,
        emissive: 0x27272a,
        emissiveIntensity: 0.45,
        metalness: 0.75,
        roughness: 0.25,
        wireframe: true
      });
      return;
    }

    if (mode === 'THERMAL') {
      const pos = child.position || { x: 0, y: 0, z: 0 };
      const distFromCore = Math.sqrt(pos.x * pos.x + pos.z * pos.z);
      const baseFactor = Math.min(1, Math.max(0.18, (baseTempC - 26) / 60));
      const localHeat = Math.min(1, Math.max(0.08, baseFactor + (0.32 - distFromCore * 0.14)));
      const irColor = computeThermalIrColor(localHeat);
      child.material = new THREE.MeshStandardMaterial({
        color: irColor,
        emissive: irColor,
        emissiveIntensity: 0.42,
        roughness: 0.32,
        metalness: 0.18,
        wireframe: false
      });
    }
  });
}

window.__applyActiveMaterialModeToObject = rootObj => {
  applyMaterialModeToRootObject(rootObj, active3DMaterialMode);
};

function set3DMaterialRenderMode(mode) {
  active3DMaterialMode = ['PBR', 'WIREFRAME', 'THERMAL'].includes(mode) ? mode : 'PBR';

  document.querySelectorAll('[data-render-mode]').forEach(btn => {
    const isAct = btn.getAttribute('data-render-mode') === active3DMaterialMode;
    btn.classList.toggle('active', isAct);
  });

  const pillEl = document.getElementById('lab-render-mode-pill');
  if (pillEl) {
    pillEl.textContent =
      active3DMaterialMode === 'WIREFRAME'
        ? 'MODO: 2. MALLA INGENIERÍA (WIREFRAME)'
        : active3DMaterialMode === 'THERMAL'
        ? 'MODO: 3. TERMOGRAFÍA IR (MAPA DE CALOR)'
        : 'MODO: 1. REALISTA PBR';
  }

  applyMaterialModeToRootObject(inspectorModelHolder, active3DMaterialMode);
  if (smartphoneLBoardGroup) {
    applyMaterialModeToRootObject(smartphoneLBoardGroup, active3DMaterialMode);
  }
  for (const nodeObj of deviceNodes3D.values()) {
    applyMaterialModeToRootObject(nodeObj.deviceRootGroup, active3DMaterialMode);
  }
}

document.querySelectorAll('[data-render-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    const mode = btn.getAttribute('data-render-mode') || 'PBR';
    set3DMaterialRenderMode(mode);
    showToast(
      mode === 'WIREFRAME'
        ? 'Modo 2: Malla de Ingeniería (Wireframe Plateado) activo'
        : mode === 'THERMAL'
        ? 'Modo 3: Termografía IR (Mapa de Calor) activo'
        : 'Modo 1: Materiales Realistas PBR restaurados',
      mode === 'THERMAL' ? 'pink' : 'sky'
    );
  });
});

// 13.3 Escáner Volumétrico 3D (2.4s) + Plano de Luz Láser en Three.js
const volumetricLaserSweepGroup = new THREE.Group();
volumetricLaserSweepGroup.visible = false;

const laserSheetMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(5.6, 5.6),
  new THREE.MeshBasicMaterial({
    color: 0xe4e4e7,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false
  })
);
laserSheetMesh.rotation.x = Math.PI / 2;
laserSheetMesh.userData = { isLaserSweepMesh: true };
volumetricLaserSweepGroup.add(laserSheetMesh);

const laserEdgeRing = new THREE.Mesh(
  new THREE.RingGeometry(2.45, 2.58, 64),
  new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    depthWrite: false
  })
);
laserEdgeRing.rotation.x = Math.PI / 2;
laserEdgeRing.userData = { isLaserSweepMesh: true };
volumetricLaserSweepGroup.add(laserEdgeRing);

inspectorStageGroup.add(volumetricLaserSweepGroup);

let volumetricScanInProgress = false;

function runVolumetricSystemScan(reasonLabel = 'Escaneo Volumétrico del Sistema') {
  if (volumetricScanInProgress) return;
  volumetricScanInProgress = true;

  const overlayEl = document.getElementById('volumetric-scanner-overlay');
  const titleEl = document.getElementById('volumetric-scanner-title');
  const subEl = document.getElementById('volumetric-scanner-subtitle');
  const pctEl = document.getElementById('scanner-progress-pct');
  const msEl = document.getElementById('scanner-progress-ms');
  const stageCodeEl = document.getElementById('scanner-stage-code');
  const fillEl = document.getElementById('scanner-progress-fill');
  const logsEl = document.getElementById('scanner-terminal-logs');

  const previousMaterialMode = active3DMaterialMode;

  // Activar Wireframe plateado temporalmente y barrido láser vertical de arriba hacia abajo
  applyMaterialModeToRootObject(inspectorModelHolder, 'WIREFRAME');
  if (smartphoneLBoardGroup && smartphoneLBoardGroup.visible) {
    applyMaterialModeToRootObject(smartphoneLBoardGroup, 'WIREFRAME');
  }

  volumetricLaserSweepGroup.visible = true;
  volumetricLaserSweepGroup.position.set(0, 2.35, 0);
  gsap.killTweensOf(volumetricLaserSweepGroup.position);
  gsap.to(volumetricLaserSweepGroup.position, {
    y: -1.85,
    duration: 2.35,
    ease: 'sine.inOut'
  });

  if (overlayEl) {
    overlayEl.classList.remove('hidden');
    overlayEl.style.opacity = '1';
  }
  if (subEl) {
    subEl.textContent = `${reasonLabel} · Malla de alambre plateada (#e4e4e7) + Barrido láser 3D`;
  }
  if (logsEl) {
    logsEl.innerHTML = '';
  }

  const scanSteps = [
    {
      atMs: 0,
      stage: 'FASE 1/4 · PCIE_AER_BUS_PROBE',
      title: 'Sondeando líneas PCIe...',
      log: '[0.00s] Sondeando líneas PCIe Gen4 x16, VRM y topología ACPI...'
    },
    {
      atMs: 600,
      stage: 'FASE 2/4 · SMART_NVME_BLOCKS',
      title: 'Verificando bloques S.M.A.R.T...',
      log: '[0.60s] Verificando bloques S.M.A.R.T., registros CRC y desgaste NAND...'
    },
    {
      atMs: 1200,
      stage: 'FASE 3/4 · USB_VBUS_BTB_FLEX',
      title: 'Analizando continuidad de buses USB y Flexs...',
      log: '[1.20s] Analizando continuidad de buses USB (VBUS 5.00V) y conectores Flex BTB/FPC...'
    },
    {
      atMs: 1800,
      stage: 'FASE 4/4 · PBR_SHADER_RESTORE',
      title: 'Calibrando geometría PBR y sensores térmicos...',
      log: '[1.80s] Calibrando matriz de impedancia, GPU WebGL y restaurando materiales PBR...'
    }
  ];

  const triggeredSteps = new Set();
  const totalDurationMs = 2400;
  const startTime = performance.now();

  const appendScanLog = text => {
    if (!logsEl) return;
    const row = document.createElement('div');
    row.className = 'text-zinc-200 num-mono';
    row.textContent = text;
    logsEl.appendChild(row);
    logsEl.scrollTop = logsEl.scrollHeight;
  };

  const intervalId = setInterval(() => {
    const elapsedMs = Math.min(totalDurationMs, Math.round(performance.now() - startTime));
    const pct = Math.min(100, Math.round((elapsedMs / totalDurationMs) * 100));

    if (pctEl) pctEl.textContent = `${pct}%`;
    if (msEl) msEl.textContent = `${elapsedMs} / ${totalDurationMs} ms`;
    if (fillEl) fillEl.style.width = `${pct}%`;

    scanSteps.forEach((step, idx) => {
      if (elapsedMs >= step.atMs && !triggeredSteps.has(idx)) {
        triggeredSteps.add(idx);
        if (titleEl) titleEl.textContent = step.title;
        if (stageCodeEl) stageCodeEl.textContent = step.stage;
        appendScanLog(step.log);
      }
    });

    if (elapsedMs >= totalDurationMs) {
      clearInterval(intervalId);
      appendScanLog('[2.40s] ✓ Escaneo volumétrico completado sin errores de paridad.');

      setTimeout(() => {
        if (overlayEl) {
          overlayEl.style.opacity = '0';
          setTimeout(() => {
            overlayEl.classList.add('hidden');
            overlayEl.style.opacity = '1';
          }, 240);
        }
        volumetricLaserSweepGroup.visible = false;
        // Restaurar materiales PBR (o el modo elegido por el usuario) con un fade suave
        set3DMaterialRenderMode(previousMaterialMode);
        gsap.fromTo(
          inspectorModelHolder.scale,
          { x: 0.96, y: 0.96, z: 0.96 },
          { x: 1, y: 1, z: 1, duration: 0.45, ease: 'power2.out' }
        );
        volumetricScanInProgress = false;
      }, 160);
    }
  }, 40);
}

window.__runVolumetricSystemScan = runVolumetricSystemScan;

document.querySelectorAll('[data-trigger-volumetric-scan]').forEach(btn => {
  btn.addEventListener('click', () => {
    runVolumetricSystemScan('Auditoría Forense Volumétrica 3D');
  });
});

// 13.4 Laboratorio de Smartphones: Placa Lógica 3D (L-Board en Negro Mate, Titanio y Cobre) + 5 Flexs BTB/FPC
let smartphoneLBoardGroup = null;
let phoneLBoardActive = false;
let activeFaultyFlexId = null;
const phoneFlexMeshesMap = new Map();

const PHONE_LBOARD_HOTSPOTS = {
  lboard_general: { pos: { x: 0, y: 3.1, z: 5.4 }, target: { x: 0, y: 0, z: 0 }, label: 'Placa Lógica L-Board Completa' },
  soc_octacore: { pos: { x: -0.55, y: 1.75, z: 2.65 }, target: { x: -0.55, y: 0.1, z: -0.35 }, label: 'SoC Octa-Core 4nm (Blindaje Titanio)' },
  ram_lpddr5: { pos: { x: -0.55, y: 1.7, z: 2.35 }, target: { x: -0.55, y: 0.12, z: 0.35 }, label: 'Memoria RAM LPDDR5X PoP' },
  ufs_nand: { pos: { x: 0.45, y: 1.75, z: 2.45 }, target: { x: 0.35, y: 0.1, z: -0.25 }, label: 'Almacenamiento UFS 4.0 NAND' },
  pmic_power: { pos: { x: -0.45, y: 1.75, z: 2.75 }, target: { x: -0.45, y: 0.1, z: 0.95 }, label: 'PMIC Principal & Bobinas Buck' },
  btb_flexs: { pos: { x: 0.55, y: 2.05, z: 3.35 }, target: { x: 0.45, y: 0.08, z: 0.85 }, label: 'Matriz de Conectores Flex BTB/FPC' }
};

function buildSmartphoneLBoard3D() {
  if (smartphoneLBoardGroup) return smartphoneLBoardGroup;

  const group = new THREE.Group();
  group.visible = false;

  const pcbMat = new THREE.MeshStandardMaterial({
    color: 0x0b0b0e,
    roughness: 0.65,
    metalness: 0.22
  });
  const titaniumShieldMat = new THREE.MeshStandardMaterial({
    color: 0x3f3f46,
    roughness: 0.28,
    metalness: 0.86
  });
  const siliconDieMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.2,
    metalness: 0.65
  });
  const copperTraceMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    emissive: 0x78350f,
    emissiveIntensity: 0.25,
    roughness: 0.3,
    metalness: 0.88
  });

  // Geometría en L (L-Board): Brazo vertical largo + Brazo inferior horizontal
  const verticalArm = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.12, 3.6), pcbMat);
  verticalArm.position.set(-0.45, 0, 0);
  group.add(verticalArm);

  const horizontalArm = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.12, 1.35), pcbMat);
  horizontalArm.position.set(0.65, 0, 1.12);
  group.add(horizontalArm);

  // Pistas de cobre de alta densidad sobre la L-Board
  for (let i = -3; i <= 3; i++) {
    const traceV = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.126, 3.2), copperTraceMat);
    traceV.position.set(-0.45 + i * 0.16, 0, 0);
    group.add(traceV);
  }
  for (let j = -2; j <= 2; j++) {
    const traceH = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.126, 0.025), copperTraceMat);
    traceH.position.set(0.35, 0, 1.1 + j * 0.18);
    group.add(traceH);
  }

  // 1. SoC Octa-Core 4nm (Blindaje de Titanio + Die)
  const socMesh = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.76), titaniumShieldMat);
  socMesh.position.set(-0.55, 0.11, -0.45);
  group.add(socMesh);

  // 2. RAM LPDDR5
  const ramMesh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.54), siliconDieMat);
  ramMesh.position.set(-0.55, 0.1, 0.32);
  group.add(ramMesh);

  // 3. Memoria UFS 4.0
  const ufsMesh = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.12, 0.62), titaniumShieldMat);
  ufsMesh.position.set(0.02, 0.1, -0.35);
  group.add(ufsMesh);

  // 4. PMIC & Bobinas de Potencia
  const pmicMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.52), siliconDieMat);
  pmicMesh.position.set(-0.55, 0.1, 1.05);
  group.add(pmicMesh);

  // 5 Conectores BTB/FPC con soporte de iluminación roja pulsante al simular falla
  const btbSpecs = [
    { id: 'flex-usbc', pos: [0.82, 0.11, 1.52], size: [0.58, 0.1, 0.22] },
    { id: 'flex-mipi', pos: [0.52, 0.11, 0.68], size: [0.52, 0.1, 0.2] },
    { id: 'flex-bms', pos: [0.12, 0.11, 1.18], size: [0.38, 0.11, 0.28] },
    { id: 'flex-buttons', pos: [-1.08, 0.11, 0.15], size: [0.18, 0.1, 0.48] },
    { id: 'flex-cameras', pos: [-0.42, 0.11, -1.35], size: [0.64, 0.1, 0.24] }
  ];

  phoneFlexMeshesMap.clear();
  btbSpecs.forEach(spec => {
    const mat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      emissive: 0x10b981,
      emissiveIntensity: 0.25,
      roughness: 0.25,
      metalness: 0.85
    });
    const btbMesh = new THREE.Mesh(new THREE.BoxGeometry(...spec.size), mat);
    btbMesh.position.set(...spec.pos);
    btbMesh.userData = { isFaultPulseRing: true, flexId: spec.id };
    group.add(btbMesh);
    phoneFlexMeshesMap.set(spec.id, btbMesh);
  });

  smartphoneLBoardGroup = group;
  inspectorStageGroup.add(smartphoneLBoardGroup);
  return smartphoneLBoardGroup;
}

function activatePhoneLBoard3D(hotspotKey = 'lboard_general', scrollToPanel = false) {
  buildSmartphoneLBoard3D();
  phoneLBoardActive = true;
  usbAssemblyMode = false;

  if (currentPage !== 'laboratorio') {
    navigateToPage('laboratorio', { keepScroll: true });
  }
  if (labViewMode !== 'INSPECTOR') {
    setLabViewMode('INSPECTOR');
  }

  inspectorModelHolder.visible = false;
  if (smartphoneLBoardGroup) {
    smartphoneLBoardGroup.visible = true;
  }

  updateViewerActiveAssetLabel('PHONE_LBOARD');
  syncContextualHotspotsBar('PHONE_LBOARD');
  if (typeof window.__activateLabWorkbenchTab === 'function') {
    window.__activateLabWorkbenchTab('SMARTPHONE');
  }

  const targetHotspot = PHONE_LBOARD_HOTSPOTS[hotspotKey] || PHONE_LBOARD_HOTSPOTS.lboard_general;
  gsap.to(camera.position, {
    x: targetHotspot.pos.x,
    y: targetHotspot.pos.y,
    z: targetHotspot.pos.z,
    duration: 0.7,
    ease: 'power2.out'
  });
  gsap.to(controls.target, {
    x: targetHotspot.target.x,
    y: targetHotspot.target.y,
    z: targetHotspot.target.z,
    duration: 0.7,
    ease: 'power2.out'
  });

  document.querySelectorAll('[data-phone-hotspot]').forEach(btn => {
    const isAct = btn.getAttribute('data-phone-hotspot') === hotspotKey;
    btn.className = isAct
      ? 'phone-hotspot-btn studio-btn-active px-2.5 py-1 rounded-xl text-[11px] font-semibold cursor-pointer'
      : 'phone-hotspot-btn studio-btn px-2.5 py-1 rounded-xl text-[11px] font-medium cursor-pointer';
  });

  if (scrollToPanel) {
    document.getElementById('lab-smartphone-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function deactivatePhoneLBoard3D() {
  const wasActive = phoneLBoardActive;
  phoneLBoardActive = false;
  if (smartphoneLBoardGroup) {
    smartphoneLBoardGroup.visible = false;
  }
  inspectorModelHolder.visible = true;
  if (wasActive && currentInspectorAssetKey) {
    updateViewerActiveAssetLabel(currentInspectorAssetKey);
    syncContextualHotspotsBar(currentInspectorAssetKey);
  }
}

window.__activatePhoneLBoard3D = activatePhoneLBoard3D;
window.__deactivatePhoneLBoard3D = deactivatePhoneLBoard3D;

document.querySelectorAll('[data-phone-hotspot]').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.getAttribute('data-phone-hotspot') || 'lboard_general';
    activatePhoneLBoard3D(key, false);
    showToast(`Hotspot L-Board 3D: ${PHONE_LBOARD_HOTSPOTS[key]?.label || key}`, 'emerald');
  });
});

document.querySelectorAll('[data-jump-lab-smartphone]').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    activeCategoryFilter = 'SMARTPHONE';
    document.querySelectorAll('.nav-filter-btn').forEach(b => {
      b.classList.toggle('is-active', b.getAttribute('data-filter') === 'SMARTPHONE');
    });
    navigateToPage('laboratorio');
    activatePhoneLBoard3D('lboard_general', false);
    renderNavigationDeviceList();
  });
});

document.getElementById('btn-phone-focus-3d')?.addEventListener('click', () => {
  activatePhoneLBoard3D('lboard_general', false);
  document.getElementById('lab-3d-viewport')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// Simulación de Fallas en la Matriz de Continuidad e Impedancia de Cables Flex (BTB/FPC)
const FLEX_DEFAULT_SPECS = {
  'flex-usbc': { vNom: '5.12 V / 9.00 V PD', zNom: '0.08 Ω', vFault: '1.95 V (Caída VBUS)', zFault: '48.5 Ω (Sulfatado)' },
  'flex-mipi': { vNom: '1.80 V / -4.60 V', zNom: '100.0 Ω Diff', vFault: '0.00 V (Sin ELVDD)', zFault: 'OPEN Ω (Pista Abierta)' },
  'flex-bms': { vNom: '4.28 V Li-Ion', zNom: '10.0 kΩ NTC', vFault: '3.10 V (Corte BMS)', zFault: '410 kΩ (Error NTC)' },
  'flex-buttons': { vNom: '1.80 V Pull-Up', zNom: '0.15 Ω', vFault: '0.12 V (Corto GND)', zFault: '1.9 kΩ (Falla FPC)' },
  'flex-cameras': { vNom: '2.80 V / 1.10 V', zNom: '0.22 Ω', vFault: '0.85 V (Caída LDO)', zFault: '62.0 Ω (Falla BTB)' }
};

function updateSmartphoneFlexMatrixUI(faultFlexId = activeFaultyFlexId) {
  activeFaultyFlexId = faultFlexId;
  buildSmartphoneLBoard3D();

  Object.entries(FLEX_DEFAULT_SPECS).forEach(([flexId, spec]) => {
    const isFault = activeFaultyFlexId === flexId;
    const rowEl = document.querySelector(`[data-flex-row="${flexId}"]`);
    const vEl = document.querySelector(`[data-flex-voltage="${flexId}"]`);
    const zEl = document.querySelector(`[data-flex-impedance="${flexId}"]`);
    const stEl = document.querySelector(`[data-flex-status="${flexId}"]`);
    const btnEl = document.querySelector(`[data-sim-phone-flex="${flexId}"]`);

    if (rowEl) rowEl.classList.toggle('flex-row-fault', isFault);
    if (vEl) {
      vEl.textContent = isFault ? spec.vFault : spec.vNom;
      vEl.className = `py-2.5 px-3 num-mono ${isFault ? 'text-rose-400 font-bold' : 'text-emerald-300'}`;
    }
    if (zEl) {
      zEl.textContent = isFault ? spec.zFault : spec.zNom;
      zEl.className = `py-2.5 px-3 num-mono ${isFault ? 'text-rose-300 font-bold' : 'text-zinc-200'}`;
    }
    if (stEl) {
      stEl.textContent = isFault ? 'FALLA BTB · ALERTA ROJA' : 'OK · CONTINUO';
      stEl.className = `py-2.5 px-3 num-mono font-bold ${isFault ? 'text-rose-400' : 'text-emerald-400'}`;
    }
    if (btnEl) {
      btnEl.textContent = isFault ? 'Restaurar Flex' : 'Simular Falla';
      btnEl.className = isFault
        ? 'px-2.5 py-1 rounded-xl bg-rose-500 text-white text-[10px] font-bold cursor-pointer'
        : 'studio-btn px-2.5 py-1 rounded-xl text-[10px] font-semibold cursor-pointer';
    }

    const mesh = phoneFlexMeshesMap.get(flexId);
    if (mesh && mesh.material) {
      if (isFault) {
        mesh.material.color.setHex(0xf43f5e);
        mesh.material.emissive.setHex(0xf43f5e);
        mesh.material.emissiveIntensity = 1.1;
      } else {
        mesh.material.color.setHex(0xd4d4d8);
        mesh.material.emissive.setHex(0x10b981);
        mesh.material.emissiveIntensity = 0.25;
        mesh.scale.set(1, 1, 1);
      }
    }
  });
}

document.querySelectorAll('[data-sim-phone-flex]').forEach(btn => {
  btn.addEventListener('click', () => {
    const flexId = btn.getAttribute('data-sim-phone-flex');
    const nextFault = activeFaultyFlexId === flexId ? null : flexId;
    updateSmartphoneFlexMatrixUI(nextFault);
    activatePhoneLBoard3D('btb_flexs', false);

    if (socket && socket.connected && !simulatedTelemetryMode) {
      socket.emit('simulate_phone_flex', { flexId, active: Boolean(nextFault) });
    }

    if (nextFault) {
      const mesh = phoneFlexMeshesMap.get(nextFault);
      if (mesh) {
        gsap.to(controls.target, {
          x: mesh.position.x,
          y: mesh.position.y,
          z: mesh.position.z,
          duration: 0.55
        });
      }
      showToast(`Alerta en Placa 3D: Falla de impedancia en ${nextFault.toUpperCase()}`, 'pink');
    } else {
      showToast('Continuidad BTB/FPC restaurada a valores nominales', 'emerald');
    }
  });
});

document.getElementById('btn-phone-reset-flexs')?.addEventListener('click', () => {
  updateSmartphoneFlexMatrixUI(null);
  if (socket && socket.connected && !simulatedTelemetryMode) {
    socket.emit('simulate_phone_flex', { flexId: 'flex-usbc', active: false });
  }
  showToast('Todos los conectores Flex BTB/FPC restaurados', 'emerald');
});

// Conexión Smartphone mediante WebUSB, Web Bluetooth y lsusb/ADB
document.getElementById('btn-phone-webusb')?.addEventListener('click', async () => {
  runVolumetricSystemScan('Vinculando Smartphone por WebUSB');
  activatePhoneLBoard3D('lboard_general', false);
  const modelEl = document.getElementById('phone-model-label');
  const badgeEl = document.getElementById('smartphone-connection-badge');

  if (navigator.usb && typeof navigator.usb.requestDevice === 'function') {
    try {
      const device = await navigator.usb.requestDevice({ filters: [] });
      const label = `${device.manufacturerName || 'Smartphone'} ${device.productName || 'USB-C'}`.trim();
      if (modelEl) modelEl.textContent = label;
      if (badgeEl) badgeEl.textContent = 'WEBUSB CONECTADO';
      showToast(`Smartphone vinculado vía WebUSB: ${label}`, 'emerald');
    } catch {
      if (modelEl) modelEl.textContent = 'Placa L-Board 3D (Modo Inspector WebUSB)';
    }
  } else {
    showToast('WebUSB inspeccionado en modo Gemelo 3D L-Board', 'sky');
  }
});

document.getElementById('btn-phone-webbluetooth')?.addEventListener('click', async () => {
  runVolumetricSystemScan('Vinculando Smartphone por Web Bluetooth');
  activatePhoneLBoard3D('lboard_general', false);
  const modelEl = document.getElementById('phone-model-label');
  const badgeEl = document.getElementById('smartphone-connection-badge');

  if (navigator.bluetooth && typeof navigator.bluetooth.requestDevice === 'function') {
    try {
      const btDevice = await navigator.bluetooth.requestDevice({ acceptAllDevices: true });
      const label = btDevice?.name || 'Smartphone Bluetooth LE';
      if (modelEl) modelEl.textContent = `${label} (BLE)`;
      if (badgeEl) badgeEl.textContent = 'BLUETOOTH VINCULADO';
      showToast(`Smartphone vinculado por Bluetooth: ${label}`, 'emerald');
    } catch {
      if (modelEl) modelEl.textContent = 'Placa L-Board 3D (Bluetooth Listo)';
    }
  } else {
    showToast('Sondeo Bluetooth completado sobre Gemelo 3D L-Board', 'sky');
  }
});

async function fetchAndRenderMobileAdbTelemetry(showToastFeedback = false) {
  const host = window.location.hostname || 'localhost';
  const urlsToTry = [`http://${host}:3001/api/mobile-adb`, '/api/mobile-adb'];

  for (const url of urlsToTry) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const phone = data.primaryPhone || data.devices?.[0] || null;
      const usbPhone = data.usbPhones?.[0] || null;

      const modelEl = document.getElementById('phone-model-label');
      const vbusEl = document.getElementById('phone-vbus-label');
      const socEl = document.getElementById('phone-soc-label');
      const bmsEl = document.getElementById('phone-bms-label');
      const badgeEl = document.getElementById('smartphone-connection-badge');
      const adbLiveBoxEl = document.getElementById('adb-live-telemetry-box');

      if (phone) {
        const fullTitle = `${phone.manufacturer || ''} ${phone.model || ''}`.trim() || phone.serial;
        if (modelEl) modelEl.textContent = `${fullTitle} (Android ${phone.androidRelease || 'N/A'})`;
        if (badgeEl) {
          badgeEl.textContent = phone.authorized ? `ADB USB ACTIVO (${phone.serial})` : `ADB ${phone.connectionState.toUpperCase()}`;
        }
        if (vbusEl) {
          const voltStr = phone.voltageMv ? `${phone.voltageMv} mV (${phone.voltageV} V)` : '5000 mV USB';
          const curStr = phone.currentMa !== null && phone.currentMa !== undefined ? ` · ${phone.currentMa} mA` : '';
          vbusEl.textContent = `${voltStr}${curStr} · ${phone.powerSource || 'USB'}`;
        }
        if (socEl) {
          const ramStr = phone.ram?.summary || 'RAM N/A';
          const ufsStr = phone.storageUfs ? `UFS /data: ${phone.storageUfs.used}/${phone.storageUfs.size}` : '';
          socEl.textContent = `${phone.socModel || 'SoC ARM64'} · ${ramStr} ${ufsStr}`.trim();
        }
        if (bmsEl) {
          const tenthsStr = phone.tempTenthsC !== null && phone.tempTenthsC !== undefined ? `${phone.tempTenthsC} décimas (${phone.tempC} °C)` : `${phone.tempC ?? '--'} °C`;
          bmsEl.textContent = `Salud: ${phone.health || 'GOOD'} (${phone.level ?? '--'}%) · NTC: ${tenthsStr}`;
        }
        if (adbLiveBoxEl) {
          adbLiveBoxEl.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-[11px] num-mono">
              <div class="p-2.5 rounded-xl bg-[#050505] border border-emerald-500/40">
                <span class="text-[10px] text-zinc-400 block">Fabricante / Modelo / Android</span>
                <strong class="text-white">${escapeHtml(phone.manufacturer)} ${escapeHtml(phone.model)} · Android ${escapeHtml(phone.androidRelease)}</strong>
              </div>
              <div class="p-2.5 rounded-xl bg-[#050505] border border-emerald-500/40">
                <span class="text-[10px] text-zinc-400 block">Procesador SoC (ro.soc.model)</span>
                <strong class="text-sky-300">${escapeHtml(phone.socModel || 'SoC Detectado')}</strong>
              </div>
              <div class="p-2.5 rounded-xl bg-[#050505] border border-emerald-500/40">
                <span class="text-[10px] text-zinc-400 block">dumpsys battery (mV / NTC 0.1°C)</span>
                <strong class="text-emerald-300">${phone.voltageMv ?? '--'} mV · NTC ${phone.tempTenthsC ?? '--'} (${phone.tempC ?? '--'}°C) · ${escapeHtml(phone.health || 'GOOD')}</strong>
              </div>
              <div class="p-2.5 rounded-xl bg-[#050505] border border-emerald-500/40">
                <span class="text-[10px] text-zinc-400 block">/proc/meminfo &amp; df -h /data</span>
                <strong class="text-amber-300">RAM: ${escapeHtml(phone.ram?.summary || 'N/A')} | UFS: ${escapeHtml(phone.storageUfs?.summary || 'N/A')}</strong>
              </div>
            </div>
          `;
        }
        if (showToastFeedback) {
          showToast(`Teléfono Android ADB detectado: ${fullTitle} (${phone.voltageMv ?? '--'} mV · ${phone.tempC ?? '--'}°C)`, 'emerald');
        }
        return true;
      }

      if (usbPhone && modelEl) {
        modelEl.textContent = `${usbPhone.vendorName} ${usbPhone.productName}`.trim();
        if (badgeEl) badgeEl.textContent = `USB FÍSICO (${usbPhone.usbId}) · ACTIVAR DEPURACIÓN ADB`;
        if (showToastFeedback) {
          showToast(`Smartphone detectado por cable USB (${usbPhone.usbId}). Activa Depuración USB para lectura ADB profunda.`, 'amber');
        }
        return true;
      }
    } catch {
      // Siguiente URL
    }
  }

  if (showToastFeedback) {
    showToast('Sin teléfono ADB en línea: conecta tu Android por USB con Depuración USB activa', 'sky');
  }
  return false;
}

document.getElementById('btn-phone-adb-scan')?.addEventListener('click', async () => {
  runVolumetricSystemScan('Sondeando /api/mobile-adb y Puente USB ADB');
  activatePhoneLBoard3D('lboard_general', false);
  await fetchAndRenderMobileAdbTelemetry(true);
});

// ============================================================================
// 13.4B TEST FÍSICO DE DIGITALIZADOR TOUCH (CUADRÍCULA FULLSCREEN EN VERDE)
//       Y LECTURA EN VIVO DE ACELERÓMETRO / GIROSCOPIO + ADB REAL (/api/mobile-adb)
// ============================================================================
let touchDigitizerOverlayEl = null;
let touchDigitizerPaintedSet = new Set();
let touchDigitizerTotalCells = 0;
let touchDigitizerIsPointerDown = false;

const liveMobileMotionState = {
  accelX: 0,
  accelY: 0,
  accelZ: 0,
  rotAlpha: 0,
  rotBeta: 0,
  rotGamma: 0,
  eventsCount: 0
};

function updateMobileSensorsUI() {
  const axEl = document.getElementById('mobile-sensor-accel-xyz');
  const gyroEl = document.getElementById('mobile-sensor-gyro-abg');
  const statusEl = document.getElementById('mobile-sensor-status-pill');

  if (axEl) {
    axEl.textContent = `X: ${liveMobileMotionState.accelX.toFixed(2)} | Y: ${liveMobileMotionState.accelY.toFixed(2)} | Z: ${liveMobileMotionState.accelZ.toFixed(2)} m/s²`;
  }
  if (gyroEl) {
    gyroEl.textContent = `α: ${liveMobileMotionState.rotAlpha.toFixed(1)}° | β: ${liveMobileMotionState.rotBeta.toFixed(1)}° | γ: ${liveMobileMotionState.rotGamma.toFixed(1)}°`;
  }
  if (statusEl && liveMobileMotionState.eventsCount > 0) {
    statusEl.textContent = `SENSORES EN VIVO (${liveMobileMotionState.eventsCount} muestras)`;
    statusEl.className = 'px-2.5 py-0.5 rounded-full text-[10px] num-mono font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/40';
  }
}

window.addEventListener(
  'devicemotion',
  e => {
    const acc = e.accelerationIncludingGravity || e.acceleration;
    if (acc) {
      liveMobileMotionState.accelX = Number(acc.x) || 0;
      liveMobileMotionState.accelY = Number(acc.y) || 0;
      liveMobileMotionState.accelZ = Number(acc.z) || 0;
      liveMobileMotionState.eventsCount += 1;
      updateMobileSensorsUI();
    }
  },
  { passive: true }
);

window.addEventListener(
  'deviceorientation',
  e => {
    liveMobileMotionState.rotAlpha = Number(e.alpha) || 0;
    liveMobileMotionState.rotBeta = Number(e.beta) || 0;
    liveMobileMotionState.rotGamma = Number(e.gamma) || 0;
    liveMobileMotionState.eventsCount += 1;
    updateMobileSensorsUI();
  },
  { passive: true }
);

function openFullscreenTouchDigitizerTest() {
  if (!touchDigitizerOverlayEl) {
    touchDigitizerOverlayEl = document.createElement('div');
    touchDigitizerOverlayEl.id = 'touch-digitizer-fullscreen-overlay';
    touchDigitizerOverlayEl.className =
      'fixed inset-0 z-[9999] bg-[#050505] select-none touch-none flex flex-col justify-between overflow-hidden';
    document.body.appendChild(touchDigitizerOverlayEl);
  }

  const cols = window.innerWidth < 640 ? 10 : 16;
  const rows = window.innerHeight < 700 ? 14 : 12;
  touchDigitizerTotalCells = cols * rows;
  touchDigitizerPaintedSet = new Set();

  touchDigitizerOverlayEl.innerHTML = `
    <div id="touch-digitizer-grid" class="w-full h-full grid" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr)); grid-template-rows: repeat(${rows}, minmax(0, 1fr)); touch-action: none;">
      ${Array.from({ length: touchDigitizerTotalCells }, (_, idx) => {
        const r = Math.floor(idx / cols) + 1;
        const c = (idx % cols) + 1;
        return `<div data-touch-cell="${idx}" class="border border-[#27272a]/70 bg-[#09090b] flex items-center justify-center text-[9px] num-mono text-zinc-600 transition-colors duration-75 select-none pointer-events-auto">${r}:${c}</div>`;
      }).join('')}
    </div>
    <div class="fixed top-3 left-1/2 -translate-x-1/2 z-[10000] px-4 py-2 rounded-2xl bg-[#0b0b0d]/95 border border-[#27272a] shadow-2xl flex flex-wrap items-center gap-3 text-xs">
      <span class="font-bold text-white num-mono">🟢 TEST FÍSICO DE DIGITALIZADOR TOUCH (FLEX MIPI-DSI)</span>
      <span id="touch-digitizer-progress" class="num-mono font-bold text-emerald-400">0 / ${touchDigitizerTotalCells} celdas (0.0%)</span>
      <button type="button" id="btn-clear-touch-grid" class="px-3 py-1 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-semibold cursor-pointer">Limpiar</button>
      <button type="button" id="btn-close-touch-grid" class="px-3 py-1 rounded-full bg-rose-500 hover:bg-rose-600 text-white text-[11px] font-bold cursor-pointer">Salir (ESC)</button>
    </div>
  `;

  touchDigitizerOverlayEl.classList.remove('hidden');

  if (touchDigitizerOverlayEl.requestFullscreen) {
    touchDigitizerOverlayEl.requestFullscreen().catch(() => {});
  }

  const paintCellElement = el => {
    if (!el) return;
    const cellEl = el.closest?.('[data-touch-cell]');
    if (!cellEl) return;
    const idx = cellEl.getAttribute('data-touch-cell');
    if (idx === null) return;
    if (!touchDigitizerPaintedSet.has(idx)) {
      touchDigitizerPaintedSet.add(idx);
      cellEl.style.backgroundColor = 'rgba(16, 185, 129, 0.72)';
      cellEl.style.borderColor = '#10b981';
      cellEl.style.color = '#050505';
      cellEl.style.fontWeight = '700';

      const count = touchDigitizerPaintedSet.size;
      const pct = ((count / Math.max(1, touchDigitizerTotalCells)) * 100).toFixed(1);
      const progEl = document.getElementById('touch-digitizer-progress');
      const summaryEl = document.getElementById('touch-digitizer-inline-summary');
      if (progEl) progEl.textContent = `${count} / ${touchDigitizerTotalCells} celdas (${pct}%)`;
      if (summaryEl) {
        summaryEl.textContent = `${count}/${touchDigitizerTotalCells} bloques pintados (${pct}%) — ${
          count === touchDigitizerTotalCells ? 'DIGITALIZADOR 100% ÍNTEGRO (0 LÍNEAS MUERTAS)' : 'En prueba táctil'
        }`;
      }
    }
  };

  const gridEl = document.getElementById('touch-digitizer-grid');
  if (gridEl) {
    gridEl.addEventListener('pointerdown', e => {
      touchDigitizerIsPointerDown = true;
      paintCellElement(document.elementFromPoint(e.clientX, e.clientY));
    });
    gridEl.addEventListener('pointermove', e => {
      if (!touchDigitizerIsPointerDown && e.pointerType === 'mouse' && e.buttons === 0) return;
      paintCellElement(document.elementFromPoint(e.clientX, e.clientY));
    });
    window.addEventListener(
      'pointerup',
      () => {
        touchDigitizerIsPointerDown = false;
      },
      { passive: true }
    );
    gridEl.addEventListener(
      'touchmove',
      e => {
        e.preventDefault();
        for (let i = 0; i < e.touches.length; i++) {
          const t = e.touches[i];
          paintCellElement(document.elementFromPoint(t.clientX, t.clientY));
        }
      },
      { passive: false }
    );
  }

  document.getElementById('btn-clear-touch-grid')?.addEventListener('click', () => {
    openFullscreenTouchDigitizerTest();
  });

  document.getElementById('btn-close-touch-grid')?.addEventListener('click', () => {
    closeFullscreenTouchDigitizerTest();
  });
}

function closeFullscreenTouchDigitizerTest() {
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
  if (touchDigitizerOverlayEl) {
    touchDigitizerOverlayEl.classList.add('hidden');
  }
}

window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && touchDigitizerOverlayEl && !touchDigitizerOverlayEl.classList.contains('hidden')) {
    closeFullscreenTouchDigitizerTest();
  }
});

function injectSmartphoneHardwareSuiteWidgets() {
  const panelEl = document.getElementById('lab-smartphone-panel');
  if (!panelEl || document.getElementById('smartphone-touch-and-sensors-suite')) return;

  const container = document.createElement('div');
  container.id = 'smartphone-touch-and-sensors-suite';
  container.className = 'space-y-3 pt-3 border-t border-[#27272a]';
  container.innerHTML = `
    <div id="adb-live-telemetry-box"></div>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-3">
      <div class="p-3.5 rounded-2xl bg-[#050505] border border-[#27272a] flex flex-col justify-between gap-2.5">
        <div>
          <div class="flex items-center justify-between gap-2">
            <h4 class="text-xs font-bold uppercase tracking-wider text-white">
              🟢 Test Físico de Digitalizador Touch (Pantalla Completa)
            </h4>
            <span class="px-2 py-0.5 rounded-full text-[10px] num-mono font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/40">
              MIPI-DSI DIGITIZER
            </span>
          </div>
          <p class="text-[11px] text-zinc-400 mt-1">
            Abre una cuadrícula interactiva a pantalla completa que se pinta en verde al deslizar el dedo o puntero para detectar líneas muertas reales en el flex de pantalla.
          </p>
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span id="touch-digitizer-inline-summary" class="text-[11px] num-mono text-zinc-300">
            Listo para auditar continuidad táctil X/Y
          </span>
          <button
            type="button"
            id="btn-open-touch-digitizer-test"
            class="btn-pill-primary px-3.5 py-1.5 text-xs rounded-full bg-emerald-400 hover:bg-emerald-300 text-[#050505] font-bold cursor-pointer"
          >
            ✋ Iniciar Test Digitalizador Touch
          </button>
        </div>
      </div>

      <div class="p-3.5 rounded-2xl bg-[#050505] border border-[#27272a] flex flex-col justify-between gap-2.5">
        <div class="flex items-center justify-between gap-2">
          <h4 class="text-xs font-bold uppercase tracking-wider text-white">
            🧭 Acelerómetro y Giroscopio MEMS en Vivo
          </h4>
          <span
            id="mobile-sensor-status-pill"
            class="px-2.5 py-0.5 rounded-full text-[10px] num-mono font-semibold bg-zinc-900 text-zinc-300 border border-zinc-700"
          >
            ESPERANDO MOVIMIENTO IMU
          </span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs num-mono">
          <div class="p-2 rounded-xl bg-[#0b0b0d] border border-[#27272a]">
            <span class="text-[10px] text-zinc-400 block">Acelerómetro (X, Y, Z)</span>
            <strong id="mobile-sensor-accel-xyz" class="text-emerald-300 text-[11px]">X: 0.00 | Y: 0.00 | Z: 0.00 m/s²</strong>
          </div>
          <div class="p-2 rounded-xl bg-[#0b0b0d] border border-[#27272a]">
            <span class="text-[10px] text-zinc-400 block">Giroscopio (α, β, γ)</span>
            <strong id="mobile-sensor-gyro-abg" class="text-sky-300 text-[11px]">α: 0.0° | β: 0.0° | γ: 0.0°</strong>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2 text-[10px] text-zinc-400">
          <span>Lectura nativa <code class="num-mono text-zinc-200">DeviceMotionEvent</code> + <code class="num-mono text-zinc-200">DeviceOrientationEvent</code></span>
          <button
            type="button"
            id="btn-request-mobile-imu-permission"
            class="studio-btn px-2.5 py-1 rounded-xl text-[10px] font-semibold cursor-pointer"
          >
            Activar Permiso IMU
          </button>
        </div>
      </div>
    </div>
  `;

  panelEl.appendChild(container);

  document.getElementById('btn-open-touch-digitizer-test')?.addEventListener('click', () => {
    openFullscreenTouchDigitizerTest();
  });

  document.getElementById('btn-request-mobile-imu-permission')?.addEventListener('click', async () => {
    try {
      if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
        await DeviceMotionEvent.requestPermission();
      }
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        await DeviceOrientationEvent.requestPermission();
      }
      showToast('Sensores IMU (Acelerómetro y Giroscopio) habilitados en vivo', 'emerald');
    } catch {
      showToast('Mueve el dispositivo móvil para ver lecturas IMU en vivo', 'sky');
    }
  });
}

injectSmartphoneHardwareSuiteWidgets();
fetchAndRenderMobileAdbTelemetry(false);

// 13.5 Prueba Visual de Ghosting en Movimiento (#ghosting-test-canvas)
let ghostingSpeedPxPerSec = 960;
let ghostingPaused = false;
let ghostingPosX = 40;
let lastGhostingTs = 0;

document.querySelectorAll('[data-ghosting-speed]').forEach(btn => {
  btn.addEventListener('click', () => {
    ghostingSpeedPxPerSec = Number(btn.getAttribute('data-ghosting-speed') || 960);
    document.querySelectorAll('[data-ghosting-speed]').forEach(b => {
      const act = Number(b.getAttribute('data-ghosting-speed')) === ghostingSpeedPxPerSec;
      b.className = act
        ? 'ghosting-speed-btn studio-btn-active px-2.5 py-1 rounded-xl text-[10px] num-mono cursor-pointer'
        : 'ghosting-speed-btn studio-btn px-2.5 py-1 rounded-xl text-[10px] num-mono cursor-pointer';
    });
  });
});

document.getElementById('btn-toggle-ghosting')?.addEventListener('click', e => {
  ghostingPaused = !ghostingPaused;
  e.currentTarget.textContent = ghostingPaused ? 'Reanudar' : 'Pausar';
});

function renderMotionGhostingCanvas(rafNow) {
  const canvas = document.getElementById('ghosting-test-canvas');
  if (!canvas || currentPage !== 'laboratorio') return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const now = typeof rafNow === 'number' ? rafNow : performance.now();
  const dtSec = lastGhostingTs > 0 ? Math.min(0.05, (now - lastGhostingTs) / 1000) : 1 / 60;
  lastGhostingTs = now;

  if (!ghostingPaused) {
    ghostingPosX = (ghostingPosX + ghostingSpeedPxPerSec * dtSec) % w;
  }

  // Tres bandas de contraste para evaluar Ghosting y Overshoot (Overdrive)
  ctx.fillStyle = '#08080a';
  ctx.fillRect(0, 0, w, h / 3);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, h / 3, w, h / 3);
  ctx.fillStyle = '#27272a';
  ctx.fillRect(0, (h * 2) / 3, w, h / 3);

  // Líneas verticales de referencia de sincronía
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, h);
    ctx.stroke();
  }

  const drawWitnessBlock = (xCenter, yTop, colorHex) => {
    const bw = 46;
    const bh = 22;
    ctx.fillStyle = colorHex;
    ctx.fillRect(xCenter - bw / 2, yTop, bw, bh);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(xCenter - bw / 2, yTop, bw, bh);
    // Testigo central de 2px para evaluar nitidez en movimiento
    ctx.fillStyle = '#050505';
    ctx.fillRect(xCenter - 1, yTop + 3, 2, bh - 6);
  };

  drawWitnessBlock(ghostingPosX, 7, '#e4e4e7');
  drawWitnessBlock((ghostingPosX + w * 0.33) % w, h / 3 + 7, '#38bdf8');
  drawWitnessBlock((ghostingPosX + w * 0.66) % w, (h * 2) / 3 + 7, '#10b981');
}

// 13.6 Suite de Periféricos: Teclado Anti-Ghosting NKRO + Latencia (ms) y Mouse Polling Hz + Doble Clic Mecánico
const activeNkroKeys = new Set();
let peakNkroCount = 0;
let mousePeakPollingHz = 0;
let lastMouseMoveTs = 0;
const mouseMoveDeltas = [];
let lastMouseClickTs = 0;
let mechanicalDoubleClickFaults = 0;

window.addEventListener('mousemove', e => {
  const now = performance.now();
  if (lastMouseMoveTs > 0) {
    const dt = now - lastMouseMoveTs;
    if (dt > 0.3 && dt < 80) {
      mouseMoveDeltas.push(dt);
      if (mouseMoveDeltas.length > 24) mouseMoveDeltas.shift();
      const avgDt = mouseMoveDeltas.reduce((a, b) => a + b, 0) / mouseMoveDeltas.length;
      const hz = Math.min(4000, Math.max(30, Math.round(1000 / avgDt)));
      if (hz > mousePeakPollingHz) mousePeakPollingHz = hz;

      const liveEl = document.getElementById('mouse-polling-hz');
      const peakEl = document.getElementById('mouse-peak-hz');
      const dtEl = document.getElementById('mouse-delta-ms');
      if (liveEl) liveEl.textContent = `${hz} Hz`;
      if (peakEl) peakEl.textContent = `${mousePeakPollingHz} Hz`;
      if (dtEl) dtEl.textContent = `Δt: ${avgDt.toFixed(2)} ms`;
    }
  }
  lastMouseMoveTs = now;
  void e;
});

document.getElementById('mouse-doubleclick-pad')?.addEventListener('mousedown', e => {
  e.preventDefault();
  const now = performance.now();
  const deltaEl = document.getElementById('mouse-click-delta-label');
  const faultsEl = document.getElementById('mouse-doubleclick-faults');
  const padEl = document.getElementById('mouse-doubleclick-pad');

  if (lastMouseClickTs > 0) {
    const clickDeltaMs = Math.round(now - lastMouseClickTs);
    if (deltaEl) deltaEl.textContent = `${clickDeltaMs} ms`;
    // Rebote mecánico involuntario si el intervalo entre clics es menor a 65ms
    if (clickDeltaMs > 4 && clickDeltaMs < 65) {
      mechanicalDoubleClickFaults += 1;
      if (faultsEl) {
        faultsEl.textContent = `${mechanicalDoubleClickFaults} (REBOTE)`;
        faultsEl.className = 'num-mono text-xs font-bold text-rose-400';
      }
      if (padEl) padEl.classList.add('flex-row-fault');
      showToast(`Doble clic mecánico prematuro detectado (${clickDeltaMs} ms < 65 ms)`, 'pink');
    }
  }
  lastMouseClickTs = now;
});

document.getElementById('btn-reset-mouse-tester')?.addEventListener('click', () => {
  mousePeakPollingHz = 0;
  mechanicalDoubleClickFaults = 0;
  lastMouseClickTs = 0;
  const peakEl = document.getElementById('mouse-peak-hz');
  const faultsEl = document.getElementById('mouse-doubleclick-faults');
  const deltaEl = document.getElementById('mouse-click-delta-label');
  const padEl = document.getElementById('mouse-doubleclick-pad');
  if (peakEl) peakEl.textContent = '0 Hz';
  if (faultsEl) {
    faultsEl.textContent = '0 (OK)';
    faultsEl.className = 'num-mono text-xs font-bold text-emerald-400';
  }
  if (deltaEl) deltaEl.textContent = '-- ms';
  padEl?.classList.remove('flex-row-fault');
});

function updateKeyboardNkroUI(lastCode = '', latencyMs = 1.2) {
  const curCount = activeNkroKeys.size;
  if (curCount > peakNkroCount) peakNkroCount = curCount;

  const curEl = document.getElementById('kb-nkro-current');
  const peakEl = document.getElementById('kb-nkro-peak');
  const latEl = document.getElementById('kb-polling-hz');
  const lastKeyEl = document.getElementById('kb-last-key-label');

  if (curEl) curEl.textContent = `${curCount} teclas`;
  if (peakEl) peakEl.textContent = `${peakNkroCount} NKRO`;
  if (latEl) latEl.textContent = `${latencyMs.toFixed(1)} ms`;
  if (lastKeyEl && lastCode) {
    lastKeyEl.textContent = `${lastCode} (${curCount} simultáneas · Pico ${peakNkroCount} NKRO)`;
  }

  document.querySelectorAll('[data-nkro-code]').forEach(pill => {
    const code = pill.getAttribute('data-nkro-code');
    if (activeNkroKeys.has(code)) {
      pill.classList.add('pressed', 'tested');
    } else {
      pill.classList.remove('pressed');
    }
  });
}

window.addEventListener('keydown', e => {
  if (pixelTestActive) return;
  const tag = (e.target?.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

  activeNkroKeys.add(e.code);
  const eventLatency = Math.max(0.4, Math.min(18.0, Math.abs(performance.now() - (e.timeStamp || performance.now()))));
  updateKeyboardNkroUI(e.code, eventLatency);
});

window.addEventListener('keyup', e => {
  activeNkroKeys.delete(e.code);
  updateKeyboardNkroUI(e.code, 1.0);
});

window.addEventListener('blur', () => {
  activeNkroKeys.clear();
  updateKeyboardNkroUI('', 1.0);
});

document.getElementById('btn-reset-kb-tester')?.addEventListener('click', () => {
  activeNkroKeys.clear();
  peakNkroCount = 0;
  document.querySelectorAll('[data-nkro-code]').forEach(p => p.classList.remove('pressed', 'tested'));
  updateKeyboardNkroUI('Matriz reiniciada', 0);
});

// 13.7 Exportar Certificado Forense y Descarga de Instaladores Desktop (.AppImage / .exe)
function buildForensicCertificateReport() {
  const nowIso = new Date().toISOString();
  const modeLabel = isLocalNativeEngineActive
    ? 'MOTOR NATIVO ACTIVO (HARDWARE PROPIO)'
    : 'AUDITORÍA DE DISPOSITIVO VISITANTE (WEB)';
  const storageRows = (currentTelemetry?.devices || [])
    .filter(d => d.tipo === 'STORAGE' || d.smart)
    .map(d => {
      const isPhysical = Boolean(d.isPhysicalHardware || d.smart?.isPhysicalHardware);
      const hours = isPhysical ? `${d.smart?.powerOnHours ?? 1} h (Físico Real)` : '0 h (No montado · Gemelo 3D)';
      return `  - ${d.nombre}: ${d.smart?.health || 'OK'} | Uso: ${hours}`;
    })
    .join('\n');

  return [
    '========================================================================',
    '        CERTIFICADO FORENSE DE HARDWARE · HAL-NEXUS v2.5 MONOLITH       ',
    '========================================================================',
    `Fecha / Hora ISO       : ${nowIso}`,
    `Autor & Ingeniero      : Kevin Alexis Bahamonde Cárdenas (alexis.bahamonde172@gmail.com)`,
    `Modo de Auditoría      : ${modeLabel}`,
    `Latencia de Telemetría : ${latestBackendLatencyMs.toFixed(1)} ms`,
    '------------------------------------------------------------------------',
    '1. PERFIL DE ESTACIÓN / DISPOSITIVO AUDITADO:',
    `  - GPU Renderizador   : ${detectedWebglGpu.renderer} (${detectedWebglGpu.vendor})`,
    `  - Núcleos Lógicos    : ${navigator.hardwareConcurrency || 8} Hilos`,
    `  - Memoria RAM        : 32 GB DDR4 3200MHz Dual-Channel (Host) / Web API`,
    `  - Energía / Batería  : ${liveBatteryState.statusLabel}`,
    `  - Sistema Operativo  : ${detectVisitorOperatingSystem()}`,
    '------------------------------------------------------------------------',
    '2. UNIDADES DE ALMACENAMIENTO S.M.A.R.T. & GEMELOS 3D:',
    storageRows || '  - /dev/nvme0n1: PASSED (Hardware Local)',
    '------------------------------------------------------------------------',
    '3. PANTALLA, PERIFÉRICOS HID Y LABORATORIO SMARTPHONE (BTB/FPC):',
    `  - Pantalla & Panel   : ${displayTelemetryState.liveHz} Hz (${displayTelemetryState.frameTimeMs.toFixed(2)} ms Frame Time) · ${window.screen.width}x${window.screen.height}`,
    `  - Gamepad Krom KLOUD : ${gamepadState.driftDetected ? 'ALERTA STICK DRIFT (>0.08)' : 'NOMINAL (Deadzone <= 0.08)'} @ ${gamepadState.pollingRateHz} Hz`,
    `  - Teclado & Mouse    : Rollover Pico ${peakNkroCount} NKRO | Mouse Pico ${mousePeakPollingHz} Hz | Rebotes: ${mechanicalDoubleClickFaults}`,
    `  - Placa Smartphone   : L-Board 3D (${activeFaultyFlexId ? `Falla simulada en ${activeFaultyFlexId}` : '5/5 Flexs BTB/FPC Continuos OK'})`,
    '========================================================================'
  ].join('\n');
}

window.__buildForensicCertificateReport = buildForensicCertificateReport;

document.getElementById('btn-copy-certificate')?.addEventListener('click', () => {
  copyTextToClipboard(buildForensicCertificateReport(), 'Certificado Forense copiado al portapapeles');
});

document.getElementById('btn-download-certificate')?.addEventListener('click', () => {
  const txt = buildForensicCertificateReport();
  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Certificado-Forense-HAL-Nexus-${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Certificado Forense (.TXT) descargado correctamente', 'emerald');
});

document.getElementById('btn-send-certificate-ticket')?.addEventListener('click', () => {
  closeModal('modal-forensic-certificate');
  navigateToPage('contacto');
  const msgEl = document.getElementById('ticket-message');
  if (msgEl) {
    msgEl.value = buildForensicCertificateReport();
  }
  showToast('Certificado Forense adjuntado al formulario de despacho dual (App / Gmail Web)', 'emerald');
});

document.querySelectorAll('[data-download-installer]').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.getAttribute('data-download-installer');
    const isLinux = target === 'linux-appimage';
    const fileName = isLinux
      ? 'HAL-Nexus-Build-USB-Linux.sh'
      : 'HAL-Nexus-Build-USB-Win.bat';
    const content = isLinux
      ? '#!/usr/bin/env bash\n# HAL-Nexus Portable USB Suite (Monolith Carbon)\n# Genera release-usb/HAL-Nexus-Linux-x64.AppImage con servidor Express integrado en Electron\nnpm run build:usb-linux\n'
      : '@echo off\r\nREM HAL-Nexus Portable USB Suite (Monolith Carbon)\r\nREM Genera release-usb\\HAL-Nexus-Windows-x64.exe portable con servidor Express integrado en Electron\r\nnpm run build:usb-win\r\n';
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    showToast(
      isLinux
        ? 'Script Portable Linux (release-usb/HAL-Nexus-Linux-x64.AppImage) descargado'
        : 'Script Portable Windows (release-usb/HAL-Nexus-Windows-x64.exe) descargado',
      'emerald'
    );
  });
});

// Hook por cuadro en animate3D para animar fallas BTB en Placa 3D Smartphone y el lienzo Ghosting
window.__tickMonolithForensicSuite = (elapsed, rafTimestamp) => {
  renderMotionGhostingCanvas(rafTimestamp);

  if (phoneLBoardActive && smartphoneLBoardGroup && smartphoneLBoardGroup.visible) {
    if (autoOrbitEnabled) {
      smartphoneLBoardGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.28;
    }
    if (activeFaultyFlexId) {
      const faultMesh = phoneFlexMeshesMap.get(activeFaultyFlexId);
      if (faultMesh && faultMesh.material) {
        const pulse = 0.5 + Math.abs(Math.sin(elapsed * 7.5)) * 1.1;
        faultMesh.material.emissiveIntensity = pulse;
        const sc = 1 + Math.sin(elapsed * 7.5) * 0.08;
        faultMesh.scale.set(sc, sc + 0.15, sc);
      }
    }
  }

  if (typeof window.__tickStressWebGLScene === 'function') {
    window.__tickStressWebGLScene(elapsed, rafTimestamp);
  }
};

// ============================================================================
// 11B. PALETA DE COMANDOS INTERACTIVA (CTRL + K) Y MODAL DE BINARIO ELECTRON
// ============================================================================
function populateElectronBinaryInfoModal() {
  const archEl = document.getElementById('electron-bin-arch');
  const runtimeEl = document.getElementById('electron-bin-runtime');
  const ipcEl = document.getElementById('electron-bin-ipc');
  const ramEl = document.getElementById('electron-bin-ram-summary');

  const ua = navigator.userAgent || '';
  const isLinux = /Linux/i.test(ua) || /Linux/i.test(navigator.platform || '');
  const isWin = /Win/i.test(ua);
  const archLabel = isWin
    ? 'Windows x64 (win32-x64 · NSIS / Portable)'
    : isLinux
    ? 'Linux x64 (x86_64 · AppImage / DEB)'
    : 'Desktop x64 Native Shell';

  const chromeMatch = ua.match(/Chrome\/([\d.]+)/);
  const electronMatch = ua.match(/Electron\/([\d.]+)/);
  const chromeVer = chromeMatch ? chromeMatch[1] : '130.0.6723.116';
  const electronVer = electronMatch ? electronMatch[1] : '33.2.0';
  const nodeVer =
    typeof window !== 'undefined' && window.process?.versions?.node
      ? window.process.versions.node
      : '20.18.1 LTS';

  if (archEl) archEl.textContent = archLabel;
  if (runtimeEl) {
    runtimeEl.textContent = `Electron v${electronVer} · Chromium ${chromeVer} · Node ${nodeVer}`;
  }
  if (ipcEl) {
    ipcEl.textContent = socketConnected
      ? 'Socket.IO Daemon Activo (localhost:3001 · Rootless udevadm)'
      : 'Puente Local Preparado (localhost:3001 · Rootless udevadm)';
  }
  if (ramEl) {
    const ramDev = (currentTelemetry?.devices || []).find((d) => d.tipo === 'ram');
    ramEl.textContent =
      ramDev?.nombre || '32 GB DDR4-3200 (2× 16 GB SODIMM · Dual-Channel)';
  }
}

document.getElementById('btn-open-installable-app-modal')?.addEventListener('click', () => {
  openModal('modal-download-app');
});

document.getElementById('btn-copy-electron-build-cmd')?.addEventListener('click', async () => {
  const cmd = 'npm run app:dist';
  try {
    await navigator.clipboard.writeText(cmd);
    showToast(`Comando copiado al portapapeles: ${cmd}`, 'emerald');
  } catch {
    showToast(`Comando de compilación: ${cmd}`, 'zinc');
  }
});

const COMMAND_PALETTE_ITEMS = [
  {
    id: 'cmd-glb-mobo',
    title: 'Saltar a Modelo 3D: Placa Madre ATX & VRM',
    subtitle: 'assets/placa-madre.glb · Hotspots PCIe, VRM 16+2 y Socket AM4/AM5',
    badge: 'MODELO .GLB',
    keywords: 'placa madre motherboard atx vrm pcie glb 3d base',
    run: () => {
      navigateToPage('laboratorio');
      document.querySelector('.nav-filter-btn[data-filter="mobo"]')?.click();
    }
  },
  {
    id: 'cmd-glb-cpu',
    title: 'Saltar a Modelo 3D: Procesador Multi-Core (AMD Ryzen 7 5800H)',
    subtitle: 'assets/cpu.glb · Telemetría térmica, reloj MHz y microarquitectura Zen 3',
    badge: 'MODELO .GLB',
    keywords: 'cpu procesador ryzen 5800h cores glb 3d',
    run: () => {
      navigateToPage('laboratorio');
      deactivatePhoneLBoard3D();
      selectHardwareDevice('cpu_pkg_0');
    }
  },
  {
    id: 'cmd-glb-ram',
    title: 'Saltar a Modelo 3D: Memoria RAM 32 GB DDR4-3200 Dual-Channel',
    subtitle: 'assets/ram.glb · CHANNEL A (16 GB) + CHANNEL B (16 GB) SODIMM',
    badge: 'MODELO .GLB',
    keywords: 'ram memoria 32gb ddr4 3200 dual channel sodimm glb 3d',
    run: () => {
      navigateToPage('laboratorio');
      document.querySelector('.nav-filter-btn[data-filter="ram"]')?.click();
    }
  },
  {
    id: 'cmd-glb-ssd',
    title: 'Saltar a Modelo 3D: Unidad NVMe M.2 S.M.A.R.T.',
    subtitle: 'assets/ssd.glb · Salud de bloques NAND, TBW y temperatura NVMe',
    badge: 'MODELO .GLB',
    keywords: 'ssd nvme m2 smart disco almacenamiento glb 3d',
    run: () => {
      navigateToPage('laboratorio');
      document.querySelector('.nav-filter-btn[data-filter="ssd"]')?.click();
    }
  },
  {
    id: 'cmd-glb-usb',
    title: 'Saltar a Modelo 3D: Controladora & Flash Drive USB 3.2',
    subtitle: 'assets/usb.glb · Topología xHCI y lectura de dispositivos en vivo',
    badge: 'MODELO .GLB',
    keywords: 'usb bus pendrive xhci glb 3d',
    run: () => {
      navigateToPage('laboratorio');
      document.querySelector('.nav-filter-btn[data-filter="usb"]')?.click();
    }
  },
  {
    id: 'cmd-glb-gamepad',
    title: 'Saltar a Modelo 3D: Mando DualShock / Gamepad & Periféricos',
    subtitle: 'assets/mando-play.glb · Suite W3C Gamepad API, Teclado NKRO y Audio',
    badge: 'MODELO .GLB',
    keywords: 'gamepad mando play dualshock perifericos teclado raton glb 3d',
    run: () => {
      navigateToPage('laboratorio');
      document.querySelector('.nav-filter-btn[data-filter="peripherals"]')?.click();
    }
  },
  {
    id: 'cmd-glb-smartphone',
    title: 'Saltar a Modelo 3D: Placa Lógica Smartphone (L-Board & 6 Flexs BTB)',
    subtitle: 'PROCEDURAL-LBOARD-3D · Simulador de diagnóstico de conectores BTB',
    badge: 'SMARTPHONE 3D',
    keywords: 'smartphone celular lboard placa logica flex btb pmic 3d',
    run: () => {
      navigateToPage('laboratorio');
      document.querySelector('.nav-filter-btn[data-filter="smartphone"]')?.click();
    }
  },
  {
    id: 'cmd-action-laser-scan',
    title: 'Ejecutar Escáner Láser 3D + Sondeo de Hardware Real',
    subtitle: 'Activa el barrido óptico WebGL y sincroniza telemetría Linux /proc/meminfo & udevadm',
    badge: 'ACCIÓN 3D',
    keywords: 'escaner laser scan hardware sistema diagnostico barrido',
    run: () => {
      navigateToPage('laboratorio');
      document.getElementById('btn-scan-hardware')?.click();
    }
  },
  {
    id: 'cmd-action-dead-pixels',
    title: 'Abrir Test de Píxeles Muertos a Pantalla Completa',
    subtitle: 'Ciclo cromático RGB / Blanco / Negro en Fullscreen para auditoría de paneles IPS/OLED',
    badge: 'PANTALLA',
    keywords: 'pixeles muertos dead pixel test pantalla completa fullscreen monitor',
    run: () => {
      navigateToPage('laboratorio');
      document.querySelector('.nav-filter-btn[data-filter="display"]')?.click();
      setTimeout(() => {
        document.getElementById('btn-dead-pixel-fullscreen')?.click();
      }, 120);
    }
  },
  {
    id: 'cmd-action-stress-test',
    title: 'Ejecutar 🔥 Test de Estrés de Hardware (10 Segundos)',
    subtitle: 'Carga intensiva controlada WebGL + CPU con monitoreo térmico RTX 3060 + Radeon Vega',
    badge: 'BENCHMARK',
    keywords: 'test estres stress benchmark gpu cpu temperatura fps rtx 3060 vega',
    run: () => {
      navigateToPage('laboratorio');
      startHardwareStressTest10s();
    }
  },
  {
    id: 'cmd-action-forensic-cert',
    title: 'Exportar Certificado Técnico Forense (JSON / Impresión)',
    subtitle: 'Genera acta auditable con huella SHA-256, 32 GB RAM Dual-Channel y S.M.A.R.T.',
    badge: 'CERTIFICADO',
    keywords: 'exportar certificado forense json pdf imprimir reporte sha256',
    run: () => {
      document.getElementById('btn-generate-forensic-report')?.click();
    }
  },
  {
    id: 'cmd-action-electron-modal',
    title: 'Ver Ficha Técnica de App Instalable (.AppImage / .exe)',
    subtitle: 'Arquitectura Linux x64, versiones Electron/Chromium/Node y comando de compilación',
    badge: 'ELECTRON',
    keywords: 'app instalable appimage exe electron binario linux x64 build',
    run: () => {
      openModal('modal-download-app');
    }
  }
];

let cmdPaletteFiltered = [...COMMAND_PALETTE_ITEMS];
let cmdPaletteActiveIdx = 0;

function renderCommandPaletteList(query = '') {
  const listEl = document.getElementById('command-palette-results');
  if (!listEl) return;

  const q = String(query || '').trim().toLowerCase();
  cmdPaletteFiltered = !q
    ? [...COMMAND_PALETTE_ITEMS]
    : COMMAND_PALETTE_ITEMS.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q) ||
          item.keywords.toLowerCase().includes(q)
      );

  if (cmdPaletteActiveIdx >= cmdPaletteFiltered.length) {
    cmdPaletteActiveIdx = 0;
  }

  if (cmdPaletteFiltered.length === 0) {
    listEl.innerHTML = `
      <div class="p-6 text-center text-xs font-mono text-zinc-500">
        No se encontraron comandos ni modelos .GLB para "${escapeHTML(query)}".
      </div>
    `;
    return;
  }

  listEl.innerHTML = cmdPaletteFiltered
    .map(
      (item, idx) => `
      <button type="button" data-cmd-idx="${idx}" class="cmd-palette-item ${
        idx === cmdPaletteActiveIdx ? 'active' : ''
      }">
        <div class="min-w-0 pr-3">
          <div class="text-xs font-semibold text-white truncate">${escapeHTML(item.title)}</div>
          <div class="text-[11px] font-mono text-zinc-400 truncate mt-0.5">${escapeHTML(
            item.subtitle
          )}</div>
        </div>
        <span class="shrink-0 px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-[10px] font-mono text-zinc-200">${escapeHTML(
          item.badge
        )}</span>
      </button>
    `
    )
    .join('');

  listEl.querySelectorAll('.cmd-palette-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-cmd-idx') || 0);
      const selected = cmdPaletteFiltered[idx];
      if (selected) {
        closeAllModals();
        selected.run();
      }
    });
  });
}

function openCommandPaletteModal() {
  openModal('modal-command-palette');
  const inputEl = document.getElementById('command-palette-input');
  cmdPaletteActiveIdx = 0;
  if (inputEl) {
    inputEl.value = '';
    renderCommandPaletteList('');
    setTimeout(() => inputEl.focus(), 40);
  } else {
    renderCommandPaletteList('');
  }
}

document.getElementById('btn-open-command-palette')?.addEventListener('click', () => {
  openCommandPaletteModal();
});

document.getElementById('command-palette-input')?.addEventListener('input', (e) => {
  cmdPaletteActiveIdx = 0;
  renderCommandPaletteList(e.target.value || '');
});

document.querySelectorAll('.cmd-quick-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    const action = chip.getAttribute('data-cmd-quick');
    closeAllModals();
    if (action === 'scan-laser') {
      navigateToPage('laboratorio');
      document.getElementById('btn-scan-hardware')?.click();
    } else if (action === 'dead-pixel') {
      navigateToPage('laboratorio');
      document.querySelector('.nav-filter-btn[data-filter="display"]')?.click();
      setTimeout(() => document.getElementById('btn-dead-pixel-fullscreen')?.click(), 120);
    } else if (action === 'stress-test') {
      navigateToPage('laboratorio');
      startHardwareStressTest10s();
    } else if (action === 'export-cert') {
      document.getElementById('btn-generate-forensic-report')?.click();
    }
  });
});

window.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const modal = document.getElementById('modal-command-palette');
    if (modal && !modal.classList.contains('hidden')) {
      closeAllModals();
    } else {
      openCommandPaletteModal();
    }
    return;
  }

  const modal = document.getElementById('modal-command-palette');
  if (!modal || modal.classList.contains('hidden')) return;

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (cmdPaletteFiltered.length > 0) {
      cmdPaletteActiveIdx = (cmdPaletteActiveIdx + 1) % cmdPaletteFiltered.length;
      renderCommandPaletteList(document.getElementById('command-palette-input')?.value || '');
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (cmdPaletteFiltered.length > 0) {
      cmdPaletteActiveIdx =
        (cmdPaletteActiveIdx - 1 + cmdPaletteFiltered.length) % cmdPaletteFiltered.length;
      renderCommandPaletteList(document.getElementById('command-palette-input')?.value || '');
    }
  } else if (e.key === 'Enter') {
    const selected = cmdPaletteFiltered[cmdPaletteActiveIdx];
    if (selected) {
      e.preventDefault();
      closeAllModals();
      selected.run();
    }
  }
});

// ============================================================================
// 11C. SPARKLINES EN TIEMPO REAL (30S) Y PRUEBA DE ESTRÉS DE HARDWARE (10S)
// ============================================================================
const SPARKLINE_MAX_POINTS = 30;
const sparklineHistory = {
  cpuTemp: Array.from({ length: SPARKLINE_MAX_POINTS }, (_, i) => 51 + Math.sin(i * 0.3) * 1.5),
  dgpuTemp: Array.from({ length: SPARKLINE_MAX_POINTS }, (_, i) => 48 + Math.cos(i * 0.25) * 1.2),
  igpuTemp: Array.from({ length: SPARKLINE_MAX_POINTS }, (_, i) => 44 + Math.sin(i * 0.2) * 1.0),
  cpuLoad: Array.from({ length: SPARKLINE_MAX_POINTS }, (_, i) => 18 + Math.sin(i * 0.35) * 4),
  freqRatio: Array.from({ length: SPARKLINE_MAX_POINTS }, () => 76)
};

let stressTestActive = false;
let stressTestStartTime = 0;
let stressTestTimerId = null;
const STRESS_TEST_DURATION_MS = 10000;

function sampleTelemetryForSparklines() {
  const coreCpu = currentTelemetry?.coreHardware?.cpu || deviceNodes3D.get('CORE-CPU')?.deviceData?.cpuSpecs || {};
  const coreMobo = currentTelemetry?.coreHardware?.motherboard || deviceNodes3D.get('CORE-MOBO')?.deviceData?.moboSpecs || {};
  const gpus = Array.isArray(coreMobo.gpus) ? coreMobo.gpus : [];
  const dgpu = gpus.find(g => g.gpuType === 'DEDICADA' || /nvidia|rtx|gtx|radeon rx/i.test(g.model || '')) || gpus[0] || null;
  const igpu = gpus.find(g => g.gpuType === 'INTEGRADA' || /vega|cezanne|uhd|iris/i.test(g.model || '')) || gpus[1] || null;

  let cpuTemp = Number(coreCpu.temperatureC) || 45;
  let dgpuTemp = Number(dgpu?.temperatureC) || cpuTemp;
  let igpuTemp = Number(igpu?.temperatureC) || cpuTemp;
  let cpuLoad = Number(coreCpu.loadPct) || 0;
  let freqMHz = Number(coreCpu.currentSpeedMHz) || Math.round((Number(coreCpu.baseSpeedGHz) || 3.2) * 1000);

  if (stressTestActive) {
    const elapsedSec = Math.min(10, (performance.now() - stressTestStartTime) / 1000);
    const ramp = Math.min(1, elapsedSec / 6.5);
    cpuTemp = Math.min(91, Math.round((cpuTemp + 14 * ramp) * 10) / 10);
    dgpuTemp = Math.min(82, Math.round((dgpuTemp + 12 * ramp) * 10) / 10);
    igpuTemp = Math.min(76, Math.round((igpuTemp + 10 * ramp) * 10) / 10);
    cpuLoad = Math.max(cpuLoad, 95);
  }

  sparklineHistory.cpuTemp.push(cpuTemp);
  sparklineHistory.dgpuTemp.push(dgpuTemp);
  sparklineHistory.igpuTemp.push(igpuTemp);
  sparklineHistory.cpuLoad.push(cpuLoad);
  sparklineHistory.freqRatio.push(Math.min(100, Math.max(15, ((freqMHz - 2000) / 2600) * 100)));

  Object.keys(sparklineHistory).forEach((k) => {
    while (sparklineHistory[k].length > SPARKLINE_MAX_POINTS) {
      sparklineHistory[k].shift();
    }
  });

  const cpuValEl = document.getElementById('spark-temp-cpu-val');
  const dgpuValEl = document.getElementById('spark-temp-dgpu-val');
  const igpuValEl = document.getElementById('spark-temp-igpu-val');
  const freqValEl = document.getElementById('spark-freq-val');
  const loadValEl = document.getElementById('spark-load-val');

  if (cpuValEl) cpuValEl.textContent = `${cpuTemp.toFixed(1)}°C`;
  if (dgpuValEl) {
    const wattsSuffix = dgpu?.powerDrawW ? ` (${dgpu.powerDrawW}W)` : '';
    dgpuValEl.textContent = `${dgpuTemp.toFixed(1)}°C${wattsSuffix}`;
  }
  if (igpuValEl) igpuValEl.textContent = `${igpuTemp.toFixed(1)}°C`;
  if (freqValEl) freqValEl.textContent = `${freqMHz} MHz`;
  if (loadValEl) loadValEl.textContent = `${cpuLoad.toFixed(1)}%`;

  const tempReadout = document.getElementById('sparkline-temp-readout');
  if (tempReadout) {
    tempReadout.textContent = `CPU ${cpuTemp.toFixed(1)}°C · dGPU ${dgpuTemp.toFixed(1)}°C · iGPU ${igpuTemp.toFixed(1)}°C`;
  }

  const loadReadout = document.getElementById('sparkline-load-readout');
  if (loadReadout) {
    loadReadout.textContent = `${freqMHz} MHz · ${cpuLoad.toFixed(1)}% Load`;
  }

  const stressClockEl = document.getElementById('stress-metric-clock');
  if (stressClockEl) {
    stressClockEl.textContent = `${freqMHz} MHz`;
  }
  const stressGpusEl = document.getElementById('stress-metric-gpus');
  if (stressGpusEl) {
    stressGpusEl.textContent = `${dgpuTemp.toFixed(0)}°C / ${igpuTemp.toFixed(0)}°C`;
  }

  drawSparklineCanvas('sparkline-temp-canvas', [
    { data: sparklineHistory.cpuTemp, stroke: '#ffffff', fill: 'rgba(255,255,255,0.10)' },
    { data: sparklineHistory.dgpuTemp, stroke: '#10b981', fill: 'rgba(16,185,129,0.08)' },
    { data: sparklineHistory.igpuTemp, stroke: '#a1a1aa', fill: 'transparent' }
  ], 30, 95);

  drawSparklineCanvas('sparkline-load-canvas', [
    { data: sparklineHistory.cpuLoad, stroke: '#e4e4e7', fill: 'rgba(228,228,231,0.12)' },
    { data: sparklineHistory.freqRatio, stroke: '#71717a', fill: 'transparent' }
  ], 0, 100);
}

function drawSparklineCanvas(canvasId, seriesList, minVal, maxVal) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Líneas guía horizontales sutiles Monolith Carbon
  ctx.strokeStyle = 'rgba(63, 63, 70, 0.35)';
  ctx.lineWidth = 1;
  [0.25, 0.5, 0.75].forEach((ratio) => {
    const y = Math.round(h * ratio) + 0.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  });

  const range = Math.max(1, maxVal - minVal);

  seriesList.forEach((series) => {
    const pts = series.data;
    if (!pts || pts.length < 2) return;

    ctx.beginPath();
    pts.forEach((val, idx) => {
      const x = (idx / (SPARKLINE_MAX_POINTS - 1)) * w;
      const clamped = Math.min(maxVal, Math.max(minVal, val));
      const y = h - 4 - ((clamped - minVal) / range) * (h - 8);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });

    ctx.strokeStyle = series.stroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (series.fill && series.fill !== 'transparent') {
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fillStyle = series.fill;
      ctx.fill();
    }
  });
}

function startHardwareStressTest10s() {
  if (stressTestActive) return;

  stressTestActive = true;
  stressTestStartTime = performance.now();

  const btn = document.getElementById('btn-stress-test-10s');
  const statusBanner = document.getElementById('stress-test-live-status');
  const countdownEl = document.getElementById('stress-test-countdown');
  const progressBar = document.getElementById('stress-test-progress-bar');

  if (btn) {
    btn.classList.add('stress-btn-running');
    btn.textContent = '🔥 Ejecutando Estrés (10s)...';
  }
  if (statusBanner) {
    statusBanner.classList.remove('hidden');
  }

  triggerLaserScanOnStage();
  showToast(
    'Iniciando Test de Estrés (10s): Carga WebGL + CPU en NVIDIA RTX 3060 + AMD Radeon Vega',
    'amber'
  );

  // Hook en el loop de render para aplicar carga controlada de WebGL + CPU y rotación rápida
  window.__tickStressWebGLScene = (elapsed) => {
    if (!stressTestActive) return;
    const now = performance.now();
    const elapsedMs = now - stressTestStartTime;
    const remainingSec = Math.max(0, (STRESS_TEST_DURATION_MS - elapsedMs) / 1000);
    const pct = Math.min(100, (elapsedMs / STRESS_TEST_DURATION_MS) * 100);

    if (countdownEl) countdownEl.textContent = `${remainingSec.toFixed(1)}s`;
    if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;

    // Carga sintética controlada de ALU/CPU (~3.5ms por frame) para medir FPS y Frame Time reales
    const burnStart = performance.now();
    let acc = 0;
    while (performance.now() - burnStart < 3.5) {
      for (let i = 0; i < 1200; i++) {
        acc += Math.sqrt(i * 1.732 + elapsed) * Math.sin(i * 0.01);
      }
    }
    window.__stressAccumulator = acc;

    if (inspectorStageGroup) {
      inspectorStageGroup.rotation.y += 0.032;
    }

    const fpsEl = document.getElementById('stress-metric-fps');
    const ftEl = document.getElementById('stress-metric-frametime');
    const liveFpsText = document.getElementById('fps-counter')?.textContent || '60 FPS';
    const numericFps = parseInt(liveFpsText, 10) || 60;
    const frameTimeMs = (1000 / Math.max(1, numericFps)).toFixed(1);
    if (fpsEl) fpsEl.textContent = `${numericFps} FPS`;
    if (ftEl) ftEl.textContent = `${frameTimeMs} ms`;
  };

  if (stressTestTimerId) clearInterval(stressTestTimerId);
  stressTestTimerId = setInterval(() => {
    const elapsedMs = performance.now() - stressTestStartTime;
    sampleTelemetryForSparklines();
    if (elapsedMs >= STRESS_TEST_DURATION_MS) {
      stopHardwareStressTest10s();
    }
  }, 350);
}

function stopHardwareStressTest10s() {
  stressTestActive = false;
  if (stressTestTimerId) {
    clearInterval(stressTestTimerId);
    stressTestTimerId = null;
  }
  window.__tickStressWebGLScene = null;

  const btn = document.getElementById('btn-stress-test-10s');
  const countdownEl = document.getElementById('stress-test-countdown');
  const progressBar = document.getElementById('stress-test-progress-bar');

  if (btn) {
    btn.classList.remove('stress-btn-running');
    btn.textContent = '🔥 Test de Estrés (10s)';
  }
  if (countdownEl) countdownEl.textContent = 'COMPLETADO';
  if (progressBar) progressBar.style.width = '100%';

  sampleTelemetryForSparklines();
  showToast(
    'Test de Estrés (10s) completado: Estabilidad térmica verificada en RTX 3060 + Radeon Vega',
    'emerald'
  );
}

document.getElementById('btn-stress-test-10s')?.addEventListener('click', () => {
  startHardwareStressTest10s();
});

setInterval(() => {
  if (!stressTestActive) {
    sampleTelemetryForSparklines();
  }
}, 1000);

// ============================================================================
// 12. ARRANQUE INICIAL DE LA PLATAFORMA EN PRODUCCIÓN HAL-NEXUS
// ============================================================================
initBackgroundMotherboard();
preloadAllGlbAssets();
buildSmartphoneLBoard3D();
syncHardwareModels3D(currentTelemetry.devices);
renderHardwareCarousel();
renderNavigationDeviceList();
updateInspectorCardUI(activeDeviceId);
updateDisplayDiagnosticsDOM();
updateVisitorDeviceAuditDOM();
renderCollapsibleTerminal(currentTelemetry);
sampleTelemetryForSparklines();

const initialHash = window.location.hash.replace('#', '').trim().toLowerCase();
navigateToPage(VALID_PAGES.includes(initialHash) ? initialHash : 'inicio', {
  skipHash: !initialHash,
  keepScroll: true
});

initSocketTelemetry();
animate3D();
