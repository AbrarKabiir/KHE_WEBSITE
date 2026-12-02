import PostDetail from "../../../components/sanctuary/PostDetail";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PostDetail type="notices" id={id} />;
}
