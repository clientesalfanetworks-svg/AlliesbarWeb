import { useParams } from "react-router-dom";

const InventoryLabels = () => {
    const {idBottle} = useParams();

    return (
        <div>
            <h1 className="text-2xl font-bold mb-4">Inventory Labels</h1>
            <p className="text-gray-600">This page will allow you to manage inventory labels.</p>
            <p className="text-gray-600 mt-2">Selected Bottle ID: {idBottle}</p>
            {/* Aquí puedes agregar más lógica para manejar las etiquetas de inventario */}
        </div>
    );
}

export default InventoryLabels;