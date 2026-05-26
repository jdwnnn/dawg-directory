import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { getAllDepartments } from '../services/departments'
import DepartmentCard from '../components/departments/DepartmentCard'
import { DepartmentCardSkeleton } from '../components/ui/Skeleton'
import { containerVariants, itemVariants, fadeInUp } from '../animations/variants'

export default function DepartmentsDirectory() {
  const { data: departments = [], isLoading } = useQuery({
    queryKey: ['departments', 'all'],
    queryFn: getAllDepartments,
  })

  return (
    <div className="min-h-screen">
      <div className="border-b border-white/6 bg-obsidian-800/20 py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div variants={fadeInUp} initial="hidden" animate="visible">
            <p className="section-label mb-3">Browse</p>
            <h1 className="font-display text-4xl sm:text-5xl font-light text-cream-100 mb-3">
              Departments
            </h1>
            <p className="text-cream-400/60">
              {departments.length} departments — find the right office for your needs
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 9 }).map((_, i) => <DepartmentCardSkeleton key={i} />)}
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {departments.map(dept => (
              <motion.div key={dept.id} variants={itemVariants}>
                <DepartmentCard department={dept} variant="featured" />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  )
}
