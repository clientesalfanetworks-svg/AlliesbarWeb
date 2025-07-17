import { useState, useEffect, useRef } from 'react';
import { FaKeyboard, FaSearch, FaArrowLeft, FaArrowRight, FaWineBottle, FaQrcode, FaCamera } from 'react-icons/fa';
import { useBottles } from '@/context/BottlesContext';
import AddBottleDetailsModal from './AddBottleDetailsModal';

interface AddBottleModalProps {
  open: boolean;
  onClose: () => void;
  onBottleSelected?: (bottleId: string) => void;
  stations: any[]; // Agregado para recibir las estaciones
}

export function AddBottleModal({ open, onClose, onBottleSelected, stations }: AddBottleModalProps) {
  const { bottles } = useBottles();
  const [mode, setMode] = useState<'qr' | 'photo' | 'manual' | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBottleId, setSelectedBottleId] = useState<string>("");
  const [showAlert, setShowAlert] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [confirmationData, setConfirmationData] = useState<any>(null); // Nuevo estado para el resumen
  const totalSteps = 3;
  const modalContentRef = useRef<HTMLDivElement>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const manualSectionRef = useRef<HTMLDivElement>(null);

  // Filter bottles by id, name, or brand
  const filteredBottles = searchTerm
    ? bottles.filter(bottle => {
        const idStr = bottle.id ? String(bottle.id).toLowerCase() : "";
        return (
          idStr.includes(searchTerm.toLowerCase()) ||
          bottle.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          bottle.brand.toLowerCase().includes(searchTerm.toLowerCase())
        );
      })
    : bottles;

  useEffect(() => {
    if (modalContentRef.current) {
      modalContentRef.current.scrollTop = 0;
    }
  }, [currentStep]);

  const handleManualClick = () => {
    setMode('manual');
    setTimeout(() => {
      manualSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100); // Espera a que el DOM renderice
  };

  // Restaurar modo QR y Foto
  const handleQRClick = () => {
    setMode('qr');
  };
  const handlePhotoClick = () => {
    setMode('photo');
  };

  const handleBottleSelect = (id: string) => {
    setSelectedBottleId(id);
    setShowAlert(true);
  };

  const handleNextStep = () => {
    if (currentStep === 1 && selectedBottleId) {
      setCurrentStep(2);
      setDetailsOpen(true);
    }
  };
  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setDetailsOpen(false);
      // Mantener la selección previa y el modo
    }
  };
  const handleDetailsNext = (data: any) => {
    setConfirmationData(data); // Guardar datos del detalle
    setDetailsOpen(false);
    setCurrentStep(3); // Ir al paso de confirmación
  };
  const handleConfirmAndSave = () => {
    // Aquí puedes usar confirmationData para crear en el contexto de inventario
    // Por ahora solo cerramos el modal y limpiamos
    setCurrentStep(1);
    setSelectedBottleId("");
    setMode(null);
    setShowAlert(false);
    setConfirmationData(null);
    onClose();
  };
  const handleClose = () => {
    setCurrentStep(1);
    setSelectedBottleId("");
    setMode(null);
    setShowAlert(false);
    setDetailsOpen(false);
    onClose();
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md transform transition-all animate-fadeIn flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-navy-700 rounded-t-lg px-4 py-3 flex justify-between items-center text-white sticky top-0 z-10">
          <h3 className="text-lg font-bold flex items-center">
            <FaWineBottle className="mr-2" />
            Add Bottle to Inventory
          </h3>
          <button onClick={handleClose} className="text-white hover:text-gray-200 transition-colors">&times;</button>
        </div>
        {/* Step indicator */}
        <div className="px-6 pt-4 pb-0 sticky top-[52px] bg-white z-10 border-b border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <span className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 1 ? "bg-[#092360] text-white" : "bg-gray-200 text-gray-600"}`}>1</span>
              <div className="mx-2 h-1 w-12 bg-gray-200 relative overflow-hidden">
                <div className="absolute inset-y-0 left-0 bg-[#092360] transition-all duration-300 ease-in-out" style={{width: `${currentStep > 1 ? '100%' : '0%'}`}}></div>
              </div>
              <span className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 2 ? "bg-[#092360] text-white" : "bg-gray-200 text-gray-600"}`}>2</span>
              <div className="mx-2 h-1 w-12 bg-gray-200 relative overflow-hidden">
                <div className="absolute inset-y-0 left-0 bg-[#092360] transition-all duration-300 ease-in-out" style={{width: `${currentStep > 2 ? '100%' : '0%'}`}}></div>
              </div>
              <span className={`w-8 h-8 rounded-full flex items-center justify-center ${currentStep >= 3 ? "bg-[#092360] text-white" : "bg-gray-200 text-gray-600"}`}>3</span>
            </div>
            <div className="text-sm text-gray-500 font-medium">Step {currentStep} of {totalSteps}</div>
          </div>
        </div>
        {/* Scrollable content */}
        <div ref={modalContentRef} className="overflow-y-auto p-6 flex-grow relative" style={{scrollbarWidth: 'thin', scrollbarColor: '#cbd5e0 #f7fafc'}}>
          {/* Step 1: Bottle selection */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="border-l-4 border-[#092360] pl-3 mb-6">
                <h4 className="font-semibold text-[#092360] text-lg">Select Bottle</h4>
                <p className="text-sm text-gray-500">Search and select the bottle to add</p>
              </div>
              <button className={`bg-navy-700 text-white rounded-lg px-4 py-3 flex items-center gap-3 shadow hover:bg-navy-800 transition-all ${mode === 'manual' ? 'opacity-60 cursor-not-allowed' : ''}`} onClick={handleQRClick} disabled={mode === 'manual'}>
                <FaQrcode className="text-xl" />
                <div className="text-left">
                  <div className="font-semibold">Scan QR</div>
                  <div className="text-xs text-white/80">Automatic camera scan</div>
                </div>
              </button>
              <button className={`bg-navy-700 text-white rounded-lg px-4 py-3 flex items-center gap-3 shadow hover:bg-navy-800 transition-all ${mode === 'manual' ? 'opacity-60 cursor-not-allowed' : ''}`} onClick={handlePhotoClick} disabled={mode === 'manual'}>
                <FaCamera className="text-xl" />
                <div className="text-left">
                  <div className="font-semibold">Capture by Photo</div>
                  <div className="text-xs text-white/80">Take a photo of the barcode</div>
                </div>
              </button>
              <button className={`bg-navy-700 text-white rounded-lg px-4 py-3 flex items-center gap-3 shadow hover:bg-navy-800 transition-all ${mode === 'manual' ? 'ring-2 ring-amber-400' : ''}`} onClick={handleManualClick}>
                <FaKeyboard className="text-xl" />
                <div className="text-left">
                  <div className="font-semibold">Manual Entry</div>
                  <div className="text-xs text-white/80">Search bottle by ID, name or brand</div>
                </div>
              </button>
              {mode === 'manual' && (
                <div className="mt-4" ref={manualSectionRef}>
                  <label className="block text-sm font-medium text-navy-700 mb-1">Search and select bottle</label>
                  <div className="relative mb-2">
                    <span className="absolute left-3 top-2.5 text-gray-400">
                      <FaSearch />
                    </span>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={e => setSearchTerm(e.target.value)}
                      placeholder="Search by ID, name or brand..."
                      className="pl-9 pr-3 py-2 border border-gray-300 rounded-md w-full focus:outline-none focus:ring-2 focus:ring-navy-700"
                    />
                  </div>
                  <div className="max-h-40 overflow-y-auto border border-gray-200 rounded-md">
                    {filteredBottles.length === 0 ? (
                      <div className="p-2 text-gray-400 text-sm">No bottles found</div>
                    ) : (
                      filteredBottles.map(bottle => (
                        <button
                          key={bottle.id}
                          className={`w-full text-left px-3 py-2 hover:bg-navy-50 ${selectedBottleId === bottle.id ? 'bg-amber-100 font-bold' : ''}`}
                          onClick={() => handleBottleSelect(bottle.id || '')}
                        >
                          <div className="flex flex-col">
                            <span>{bottle.name} - {bottle.brand}</span>
                            {bottle.id && (
                              <span className="text-xs text-gray-500">ID: {bottle.id}</span>
                            )}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                  {showAlert && selectedBottleId && (
                    <div className="mt-2 p-2 bg-green-100 text-green-800 rounded text-sm font-medium">Bottle selected!</div>
                  )}
                </div>
              )}
            </div>
          )}
          {/* Step 2: Details modal (rendered as overlay) */}
          {currentStep === 2 && detailsOpen && selectedBottleId && (
            <AddBottleDetailsModal
              open={detailsOpen}
              onClose={handlePreviousStep}
              idBottle={selectedBottleId}
              stations={stations}
              onNext={handleDetailsNext}
              initialData={confirmationData} // <-- Pasar datos previos al volver del paso 3
            />
          )}
          {/* Step 3: Confirmación/resumen */}
          {currentStep === 3 && confirmationData && (
            <div className="space-y-6">
              <div className="border-l-4 border-[#092360] pl-3 mb-6">
                <h4 className="font-semibold text-[#092360] text-lg">Confirm Details</h4>
                <p className="text-sm text-gray-500">Review the information before saving</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="mb-2"><strong>Bottle ID:</strong> {confirmationData.id_bottle}</div>
                <div className="mb-2"><strong>Station:</strong> {stations.find(s => s.id === confirmationData.id_station)?.name || confirmationData.id_station}</div>
                <div className="mb-2"><strong>Quantity:</strong> {confirmationData.quantity}</div>
                <div className="mb-2"><strong>Sale Price:</strong> ${confirmationData.sale_price}</div>
                <div className="mb-2"><strong>Cost:</strong> ${confirmationData.cost}</div>
              </div>
              <button
                onClick={handleConfirmAndSave}
                className="w-full bg-amber-400 hover:bg-amber-500 text-black font-medium py-2 px-6 rounded-lg shadow-sm flex items-center justify-center transition-colors min-w-[160px]"
              >
                Confirm and Save
              </button>
            </div>
          )}
        </div>
        {/* Sticky footer navigation */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg flex justify-between sticky bottom-0">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={() => {
                if (currentStep === 3) {
                  setCurrentStep(2);
                  setDetailsOpen(true);
                } else {
                  handlePreviousStep();
                }
              }}
              className="bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors min-w-[120px] justify-center"
            >
              <FaArrowLeft className="mr-2" />
              Back
            </button>
          ) : (
            <div></div>
          )}
          {currentStep < totalSteps ? (
            <button
              type="button"
              onClick={handleNextStep}
              className={`bg-[#092360] hover:bg-[#071c4a] text-white font-medium py-2 px-6 rounded-lg shadow-sm flex items-center transition-colors min-w-[120px] justify-center ${!selectedBottleId ? 'opacity-60 cursor-not-allowed' : ''}`}
              disabled={!selectedBottleId}
            >
              Next
              <FaArrowRight className="ml-2" />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default AddBottleModal;
