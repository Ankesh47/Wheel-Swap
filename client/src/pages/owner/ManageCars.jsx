import React, { useEffect, useState } from 'react'
import { assets} from '../../assets/assets'
import Title from '../../components/owner/Title'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'
import BlockedDatesModal from '../../components/owner/BlockedDatesModal'

const ManageCars = () => {

  const {isOwner, axios, currency} = useAppContext()

  const [cars, setCars] = useState([])
  const [selectedCar, setSelectedCar] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const fetchOwnerCars = async ()=>{
    try {
      const {data} = await axios.get('/api/owner/cars')
      if(data.success){
        setCars(data.cars)
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const toggleAvailability = async (carId)=>{
    try {
      const {data} = await axios.post('/api/owner/toggle-car', {carId})
      if(data.success){
        toast.success(data.message)
        fetchOwnerCars()
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const deleteCar = async (carId)=>{
    try {

      const confirm = window.confirm('Are you sure you want to delete this car?')

      if(!confirm) return null

      const {data} = await axios.post('/api/owner/delete-car', {carId})
      if(data.success){
        toast.success(data.message)
        fetchOwnerCars()
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  const openBlockedDatesModal = (car) => {
    setSelectedCar(car)
    setIsModalOpen(true)
  }

  const closeBlockedDatesModal = () => {
    setSelectedCar(null)
    setIsModalOpen(false)
  }

  useEffect(()=>{
    isOwner && fetchOwnerCars()
  },[isOwner])

  return (
    <div className='px-4 pt-10 md:px-10 w-full'>
      
      <Title title="Manage Cars" subTitle="View all listed cars, update their details, or remove them from the booking platform."/>

      <div className='max-w-4xl w-full rounded-md overflow-hidden border border-borderColor mt-6'>

        <table className='w-full border-collapse text-left text-sm text-gray-600'>
          <thead className='text-gray-500'>
            <tr>
              <th className="p-3 font-medium">Car</th>
              <th className="p-3 font-medium max-md:hidden">Category</th>
              <th className="p-3 font-medium">Price</th>
              <th className="p-3 font-medium max-md:hidden">Status</th>
              <th className="p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cars.map((car, index)=>(
              <tr key={index} className='border-t border-borderColor'>

                <td className='p-3 flex items-center gap-3'>
                  <img src={car.image} alt="" className="h-12 w-12 aspect-square rounded-md object-cover"/>
                  <div className='max-md:hidden'>
                    <p className='font-medium'>{car.brand} {car.model}</p>
                    <p className='text-xs text-gray-500'>{car.seating_capacity} • {car.transmission}</p>
                  </div>
                </td>

                <td className='p-3 max-md:hidden'>{car.category}</td>
                <td className='p-3'>{currency}{car.pricePerDay}/day</td>

                <td className='p-3 max-md:hidden'>
                  <span className={`px-3 py-1 rounded-full text-xs ${car.isAvaliable ? 'bg-green-100 text-green-500' : 'bg-red-100 text-red-500'}`}>
                    {car.isAvaliable ? "Available" : "Unavailable" }
                  </span>
                  {car.blockedDates && car.blockedDates.length > 0 && (
                    <div className='text-xs text-orange-600 mt-1'>
                      {car.blockedDates.length} blocked period(s)
                    </div>
                  )}
                </td>

                <td className='flex items-center gap-4 p-3'>

                  <button
                    onClick={()=> toggleAvailability(car._id)}
                    className='p-2 hover:bg-gray-100 rounded-full transition-colors duration-200'
                    title={car.isAvaliable ? "Make Unavailable" : "Make Available"}
                  >
                    <img 
                      src={car.isAvaliable ? assets.eye_close_icon : assets.eye_icon} 
                      alt="" 
                      className='w-10 h-10'
                    />
                  </button>

                  <button
                    onClick={() => openBlockedDatesModal(car)}
                    className='p-2 hover:bg-gray-100 rounded-full transition-colors duration-200'
                    title="Manage Blocked Dates"
                  >
                    <img 
                      src={assets.calendar_icon_colored} 
                      alt="" 
                      className='w-5 h-5'
                    />
                  </button>

                  <button
                    onClick={()=> deleteCar(car._id)}
                    className='p-2 hover:bg-red-100 rounded-full transition-colors duration-200'
                    title="Delete Car"
                  >
                    <img 
                      src={assets.delete_icon} 
                      alt="" 
                      className='w-10 h-10'
                    />
                  </button>
                </td>

              </tr>
            ))}
          </tbody>
        </table>

      </div>

      {/* Blocked Dates Modal */}
      <BlockedDatesModal
        isOpen={isModalOpen}
        onClose={closeBlockedDatesModal}
        car={selectedCar}
        onUpdate={fetchOwnerCars}
      />

    </div>
  )
}

export default ManageCars
