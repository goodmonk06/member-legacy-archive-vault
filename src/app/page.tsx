export default function Home() {
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to the Legacy Archive Vault
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Curating member stories, achievements, and transformations for lasting impact.
          Discover testimonies, celebrate milestones, and preserve meaningful contributions.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mt-12">
        <div className="card text-center">
          <div className="text-4xl mb-4">📖</div>
          <h3 className="text-lg font-semibold mb-2">Stories</h3>
          <p className="text-gray-600">
            Personal testimonies and transformation journeys
          </p>
        </div>

        <div className="card text-center">
          <div className="text-4xl mb-4">🏆</div>
          <h3 className="text-lg font-semibold mb-2">Achievements</h3>
          <p className="text-gray-600">
            Milestones and impactful contributions
          </p>
        </div>

        <div className="card text-center">
          <div className="text-4xl mb-4">✨</div>
          <h3 className="text-lg font-semibold mb-2">Collections</h3>
          <p className="text-gray-600">
            Curated highlights and themed showcases
          </p>
        </div>
      </div>
    </div>
  );
}
