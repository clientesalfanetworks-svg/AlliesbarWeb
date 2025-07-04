import React, { useState } from 'react';
import { useBottles } from '@/context/BottlesContext';
import { bottleCategories, bottleColors, bottleTypes, type Bottle } from '@/core/models/bottle';
import CountrySelector, { type SelectMenuOption } from '@/components/ui/countrySelector';
import { COUNTRIES } from '@/data/countries';
import { FormField } from '@/components/ui/FormField';
import { TextInput } from '@/components/ui/TextInput2';
import { Select } from '@/components/ui/Select';
import { DateInput } from '@/components/ui/DateInput';
import { Button } from '@/components/ui/Button';
import { FaTimes, FaWineBottle } from 'react-icons/fa';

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
        productionDate: new Date().toISOString().split('T')[0],
    });

    const [errors, setErrors] = useState<Record<string, string>>({});

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name?.trim()) {
            newErrors.name = 'Name is required';
        }
        if (!formData.brand?.trim()) {
            newErrors.brand = 'Brand is required';
        }
        if (!formData.milliliters || formData.milliliters <= 0) {
            newErrors.milliliters = 'Volume must be greater than 0';
        }
        if (!formData.height || formData.height <= 0) {
            newErrors.height = 'Height must be greater than 0';
        }
        if (!formData.cost || formData.cost < 0) {
            newErrors.cost = 'Cost cannot be negative';
        }
        if (!formData.retailPrice || formData.retailPrice < 0) {
            newErrors.retailPrice = 'Retail price cannot be negative';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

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
        
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }

        const numericFields = ['milliliters', 'height', 'cost', 'retailPrice'];

        if (numericFields.includes(name)) {
            const numericRegex = /^[0-9]*\.?[0-9]*$/;
            if (value !== '' && !numericRegex.test(value)) {
                return;
            }
        }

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

    // Transform bottle types to options
    const typeOptions = Object.entries(bottleTypes).map(([key, value]) => ({
        value: key,
        label: value
    }));

    const categoryOptions = Object.entries(bottleCategories).map(([key, value]) => ({
        value: key,
        label: value
    }));

    const colorOptions = Object.entries(bottleColors).map(([key, value]) => ({
        value: key,
        label: value
    }));

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                {/* Header */}
                <div className="bg-primary-gradient text-white p-6 rounded-t-2xl">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-white/20 rounded-lg">
                                <FaWineBottle className="text-2xl" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold">Add New Bottle</h2>
                                <p className="text-white/80 text-sm">Create a new bottle entry for your inventory</p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                            disabled={loading}
                        >
                            <FaTimes className="text-xl" />
                        </button>
                    </div>
                </div>

                {/* Form */}
                <div className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Basic Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                                Basic Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField label="Name" required error={errors.name}>
                                    <TextInput
                                        name="name"
                                        value={formData.name || ''}
                                        onChange={handleInputChange}
                                        placeholder="Enter bottle name"
                                        required
                                    />
                                </FormField>

                                <FormField label="Brand" required error={errors.brand}>
                                    <TextInput
                                        name="brand"
                                        value={formData.brand || ''}
                                        onChange={handleInputChange}
                                        placeholder="Enter brand name"
                                        required
                                    />
                                </FormField>

                                <FormField label="Type" required>
                                    <Select
                                        name="type"
                                        value={formData.type || ''}
                                        onChange={handleInputChange}
                                        options={typeOptions}
                                        required
                                    />
                                </FormField>

                                <FormField label="Category" required>
                                    <Select
                                        name="category"
                                        value={formData.category || ''}
                                        onChange={handleInputChange}
                                        options={categoryOptions}
                                        required
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Physical Properties */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                                Physical Properties
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FormField label="Volume (ml)" required error={errors.milliliters}>
                                    <TextInput
                                        name="milliliters"
                                        value={formData.milliliters || ''}
                                        onChange={handleInputChange}
                                        type="number"
                                        min="1"
                                        placeholder="750"
                                        required
                                    />
                                </FormField>

                                <FormField label="Height (cm)" required error={errors.height}>
                                    <TextInput
                                        name="height"
                                        value={formData.height || ''}
                                        onChange={handleInputChange}
                                        type="number"
                                        min="1"
                                        step="0.1"
                                        placeholder="25.0"
                                        required
                                    />
                                </FormField>

                                <FormField label="Color" required>
                                    <Select
                                        name="color"
                                        value={formData.color || ''}
                                        onChange={handleInputChange}
                                        options={colorOptions}
                                        required
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Origin Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                                Origin Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField label="Country of Origin">
                                    <CountrySelector
                                        id="countryOfOrigin"
                                        onChange={handleCountryChange('countryOfOrigin')}
                                        name="countryOfOrigin"
                                        selectedValue={
                                            COUNTRIES.find(option => option.value === formData.countryOfOrigin) ||
                                            COUNTRIES[0]
                                        }
                                    />
                                </FormField>

                                <FormField label="Manufacture">
                                    <CountrySelector
                                        id="manufacture"
                                        onChange={handleCountryChange('manufacture')}
                                        name="manufacture"
                                        selectedValue={
                                            COUNTRIES.find(option => option.value === formData.manufacture) as SelectMenuOption
                                        }
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Pricing */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                                Pricing
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField label="Cost" required error={errors.cost}>
                                    <TextInput
                                        name="cost"
                                        value={formData.cost || ''}
                                        onChange={handleInputChange}
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder="0.00"
                                        required
                                    />
                                </FormField>

                                <FormField label="Retail Price" required error={errors.retailPrice}>
                                    <TextInput
                                        name="retailPrice"
                                        value={formData.retailPrice || ''}
                                        onChange={handleInputChange}
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder="0.00"
                                        required
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Additional Information */}
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-primary border-b border-gray-200 pb-2">
                                Additional Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormField label="Photo URL">
                                    <TextInput
                                        name="photo"
                                        value={formData.photo || ''}
                                        onChange={handleInputChange}
                                        type="url"
                                        placeholder="https://example.com/image.jpg"
                                    />
                                </FormField>

                                <FormField label="Container">
                                    <TextInput
                                        name="container"
                                        value={formData.container || ''}
                                        onChange={handleInputChange}
                                        placeholder="Bottle"
                                    />
                                </FormField>

                                <FormField label="Barcode">
                                    <TextInput
                                        name="barcode"
                                        value={formData.barcode || ''}
                                        onChange={handleInputChange}
                                        placeholder="Enter barcode"
                                    />
                                </FormField>

                                <FormField label="Production Date">
                                    <DateInput
                                        name="productionDate"
                                        value={formData.productionDate || ''}
                                        onChange={handleInputChange}
                                    />
                                </FormField>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={onClose}
                                disabled={loading}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="primary"
                                loading={loading}
                                disabled={loading}
                            >
                                Create Bottle
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateBottleForm;