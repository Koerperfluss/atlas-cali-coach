import SwiftUI
import PhotosUI

struct UploadView: View {
    @State private var selectedItem: PhotosPickerItem? = nil
    @State private var selectedImageData: Data? = nil
    
    var body: some View {
        NavigationStack {
            VStack {
                if let selectedImageData,
                   let uiImage = UIImage(data: selectedImageData) {
                    Image(uiImage: uiImage)
                        .resizable()
                        .scaledToFit()
                        .frame(maxHeight: 300)
                        .cornerRadius(12)
                        .padding()
                } else {
                    ContentUnavailableView(
                        "Keine Medien",
                        systemImage: "video.badge.plus",
                        description: Text("Lade ein Video oder Foto deines Trainings für die Kinetic Chain Analyse hoch.")
                    )
                }
                
                PhotosPicker(
                    selection: $selectedItem,
                    matching: .any(of: [.videos, .images]),
                    photoLibrary: .shared()
                ) {
                    Label("Medium auswählen", systemImage: "photo.on.rectangle.angled")
                        .font(.headline)
                        .foregroundStyle(.white)
                        .padding()
                        .background(Color.orange)
                        .cornerRadius(10)
                }
                .onChange(of: selectedItem) { newItem in
                    Task {
                        if let data = try? await newItem?.loadTransferable(type: Data.self) {
                            selectedImageData = data
                        }
                    }
                }
                
                Spacer()
            }
            .navigationTitle("Upload & Analyse")
            .background(Color(red: 0.05, green: 0.07, blue: 0.1).ignoresSafeArea())
        }
    }
}

#Preview {
    UploadView()
        .preferredColorScheme(.dark)
}
