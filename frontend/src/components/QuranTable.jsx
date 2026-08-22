function QuranTable({ verses = [] }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 px-6 py-4">
        <h2 className="text-xl font-bold text-gray-900">
          Qur'an Verses ({verses.length})
        </h2>
      </div>

      <div className="p-6 text-gray-500">
        Quran table will come here.
      </div>
    </div>
  );
}

export default QuranTable;