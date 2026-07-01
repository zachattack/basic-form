import SignUpForm from '@/components/SignUpForm'

export default function Home() {
  return (
    <>
      <header className="w-full text-center">
        <h1 className="page-header text-lrg">Submit your application</h1>
      </header>
      <SignUpForm />
    </>
  )
}
