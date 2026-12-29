import FestivalPage from "../../../FestivalPage"

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <FestivalPage path={`/competitions/${encodeURIComponent(id)}`} />
}
