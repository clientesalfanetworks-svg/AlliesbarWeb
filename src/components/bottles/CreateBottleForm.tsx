import React, { useState } from 'react';
import { useBottles } from '@/context/BottlesContext';
import { bottleCategories, bottleColors, bottleTypes, type Bottle } from '@/core/models/bottle';
import CountrySelector, { type SelectMenuOption } from '../ui/countrySelector';
import { COUNTRIES } from '@/data/countries';
import { DateInput } from '../ui/DateInput';
import { FormField } from '../ui/FormField';

interface CreateBottleFormProps {
    onClose: () => void;
    onSuccess?: () => void;
    isOpen: boolean;
}

const CreateBottleForm: React.FC<CreateBottleFormProps> = ({ onClose, onSuccess, isOpen }) => {
    const { createBottle, loading } = useBottles();
    const [formData, setFormData] = useState<Partial<Bottle>>({
        name: '',
        brand: '',
        type: 'DARK_BEER',
        category: 'WHISKEY',
        color: 'BLACK',
        milliliters: 750,
        height: 25,
        countryOfOrigin: 'US',
        manufacture: 'US',
        barcode: '',
        photo: '',
        cost: 0,
        retailPrice: 0,
        container: 'Bottle',
        QRCode: '',
        productionDate: new Date().toISOString().split('T')[0], // Formato YYYY-MM-DD
    });



    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const submitData = {
                ...formData,
                milliliters: Number(formData.milliliters) || 0,
                height: Number(formData.height) || 0,
                cost: formData.cost || '0',
                retailPrice: formData.retailPrice || '0',
            };

            await createBottle(submitData as Omit<Bottle, "id">);
            onSuccess?.();
            onClose();
        } catch (error) {
            console.error('Error creating bottle:', error);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        const numericFields = ['milliliters', 'height', 'cost', 'retailPrice'];

        if (numericFields.includes(name)) {
            // Solo permitir números, punto decimal y string vacío
            const numericRegex = /^[0-9]*\.?[0-9]*$/;

            // Si contiene letras u otros caracteres inválidos, SALIR inmediatamente
            if (value !== '' && !numericRegex.test(value)) {
                return;
            }

            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
            return;
        }

        // Para campos no numéricos
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };
    const handleCountryChange = (field: 'countryOfOrigin' | 'manufacture') => (value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };


    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4 drop-shadow-xl">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New Bottle</h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Name *
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Brand *
                                </label>
                                <input
                                    type="text"
                                    name="brand"
                                    value={formData.brand}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Type *
                                </label>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    {
                                        bottleTypes && Object.entries(bottleTypes).map(([key, value]) => (
                                            <option key={key} value={key}>
                                                {value}
                                            </option>
                                        ))
                                    }
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Category *
                                </label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    {
                                        bottleCategories && Object.entries(bottleCategories).map(([key, value]) => (
                                            <option key={key} value={key}>
                                                {value}
                                            </option>
                                        ))
                                    }
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Color *
                                </label>
                                <select
                                    name="color"
                                    value={formData.color}
                                    onChange={handleInputChange}
                                    required
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                >
                                    {
                                        bottleColors && Object.entries(bottleColors).map(([key, value]) => (
                                            <option key={key} value={key}>
                                                {value}
                                            </option>
                                        ))
                                    }
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Volume (ml) *
                                </label>
                                <input
                                    name="milliliters"
                                    value={formData.milliliters}
                                    onChange={handleInputChange}
                                    required
                                    min="1"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Height (cm) *
                                </label>
                                <input
                                    name="height"
                                    value={formData.height}
                                    onChange={handleInputChange}
                                    required
                                    min="1"
                                    step="0.1"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Country of Origin
                                </label>
                                <CountrySelector
                                    id={'countryOfOrigin'}
                                    onChange={handleCountryChange('countryOfOrigin')}
                                    name="countryOfOrigin"
                                    selectedValue={
                                        COUNTRIES.find(option => option.value === formData.countryOfOrigin) ||
                                        COUNTRIES[0] // Fallback al primer país si no se encuentra
                                    }
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Manufacture
                                </label>

                                <CountrySelector
                                    id={'manufacture'}
                                    onChange={handleCountryChange('manufacture')}
                                    name="manufacture"
                                    selectedValue={COUNTRIES.find(option => option.value === formData.manufacture) as SelectMenuOption}
                                />
                            </div>



                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Photo URL
                                </label>
                                <input
                                    type="url"
                                    name="photo"
                                    value={formData.photo}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Cost *
                                </label>
                                <input
                                    name="cost"
                                    value={formData.cost}
                                    onChange={handleInputChange}
                                    required
                                    min="0"
                                    step="0.01"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Retail Price *
                                </label>
                                <input
                                    name="retailPrice"
                                    value={formData.retailPrice}
                                    onChange={handleInputChange}
                                    required
                                    min="0"
                                    step="0.01"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Container
                                </label>
                                <input
                                    type="text"
                                    name="container"
                                    value={formData.container}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                            </div>

                            {
                                // Production date field
                            }
                                  <FormField label="Production Date">
                                    <DateInput
                                        name="productionDate"
                                        value={formData.productionDate || ''}
                                        onChange={handleInputChange}
                                    />
                                </FormField>
                        </div>

                        <div className="flex justify-end space-x-3 pt-6">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                disabled={loading}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                            >
                                {loading ? 'Creating...' : 'Create Bottle'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateBottleForm;